"""Integración con API_RNP: configuración, cuota compartida, consulta y normalización.

La cuota persiste en la base de datos y solo guarda tiempos, nunca datos personales.
La consulta independiente conserva el JSON; consultar_renaper lo adapta para
Infancias sin crear personas ni consultar la API de historia clínica familiar.
"""

import logging
import math
import time
from collections.abc import Iterator, Sequence
from contextlib import contextmanager
from datetime import date, timezone
from email.utils import parsedate_to_datetime
from typing import cast

import requests
from decouple import UndefinedValueError, config
from django.db import DatabaseError

from ..clases import (
    Ciudadano, ConsultaIdentidad, DatosDigitalizacion,
    DatosPersonaRNP, DatosSisrosRNP, EstadoLimites, IdentidadHTTPError,
    IdentidadLimiteExcedido, IdentidadRespuestaParcial, IdentidadRevisionRequerida,
    JsonObject, JsonValue, ResultadoIdentidad, SeccionIdentidad,
    ServicioExternoError, ServicioExternoNoConfigurado, SexoIdentidad,
)
from ..models import LimiteRenaper
from ..utils import TIMEOUT_EXTERNO

logger = logging.getLogger(__name__)

CONSULTAS_POR_MINUTO = 2
CONSULTAS_POR_DIA = 48
INTERVALO_CONSULTAS = 3
# Liberar una reserva abandonada si el proceso termina durante la llamada HTTP.
DURACION_RESERVA = 120


def _reservar(estado: EstadoLimites, ahora: float) -> None:
    # Ventana móvil de 24 horas: conservadora frente a un cupo por día calendario.
    estado.consultas = [fecha for fecha in estado.consultas if fecha > ahora - 86400]
    disponible = estado.bloqueado_hasta
    minuto = [fecha for fecha in estado.consultas if fecha > ahora - 60]
    if len(minuto) >= CONSULTAS_POR_MINUTO:
        disponible = max(disponible, minuto[-CONSULTAS_POR_MINUTO] + 60)
    if len(estado.consultas) >= CONSULTAS_POR_DIA:
        # Si el estado anterior supera la nueva cuota, esperar hasta que queden 47.
        disponible = max(disponible, estado.consultas[-CONSULTAS_POR_DIA] + 86400)
    if disponible > ahora:
        raise IdentidadLimiteExcedido(math.ceil(disponible - ahora))
    estado.consultas.append(ahora)
    estado.bloqueado_hasta = ahora + INTERVALO_CONSULTAS


@contextmanager
def limitar_consulta() -> Iterator[EstadoLimites]:
    try:
        registro, _ = LimiteRenaper.objects.get_or_create(pk=1)
        estado = EstadoLimites(registro.consultas, registro.bloqueado_hasta)
        ahora = time.time()
        if registro.reservado_hasta > ahora:
            raise IdentidadLimiteExcedido(INTERVALO_CONSULTAS)
        _reservar(estado, ahora)
        revision = registro.revision + 1
        # Solo un proceso puede reservar la revisión leída. Guardar antes del HTTP
        # cuenta el intento aunque el proceso termine sin recibir una respuesta.
        reservado = LimiteRenaper.objects.filter(pk=1, revision=registro.revision).update(
            consultas=estado.consultas, bloqueado_hasta=estado.bloqueado_hasta,
            reservado_hasta=ahora + DURACION_RESERVA, revision=revision,
        )
        if not reservado:
            raise IdentidadLimiteExcedido(INTERVALO_CONSULTAS)
        try:
            yield estado
        finally:
            estado.consultas[-1] = max(estado.consultas[-1], time.time())
            estado.pausar(INTERVALO_CONSULTAS)
            guardado = LimiteRenaper.objects.filter(pk=1, revision=revision).update(
                consultas=estado.consultas, bloqueado_hasta=estado.bloqueado_hasta,
                reservado_hasta=0, revision=revision + 1,
            )
            if not guardado:
                raise ServicioExternoError("La reserva de consulta de Identidad venció.")
    except DatabaseError as exc:
        raise ServicioExternoError("No se pudo verificar el límite compartido de Identidad.") from exc


def _consulta(dni: str, sexo: SexoIdentidad, secciones: Sequence[SeccionIdentidad] | None) -> ConsultaIdentidad:
    dni = dni.strip()
    if not dni.isascii() or not dni.isdigit():
        raise ValueError("El DNI debe ser un texto con dígitos.")
    datos: ConsultaIdentidad = {"dni": dni, "sexo": sexo}
    if secciones is not None:
        if not secciones:
            raise ValueError("Indicá al menos una sección.")
        datos["secciones"] = list(dict.fromkeys(secciones))
    if sexo == "X":
        if secciones is None:
            # Omitir secciones pediría también PUCO, que no admite X.
            raise ValueError("Para sexo X indicá las secciones explícitamente, sin puco.")
        if "puco" in secciones:
            raise ValueError("PUCO no admite sexo X.")
    return datos


def _retry_after(valor: str | None) -> int:
    if valor:
        valor = valor.strip()
        if valor.isascii() and valor.isdigit():
            return max(3, int(valor))
        try:
            fecha = parsedate_to_datetime(valor)
            if fecha.tzinfo is None:
                fecha = fecha.replace(tzinfo=timezone.utc)
            return max(3, math.ceil(fecha.timestamp() - time.time()))
        except (TypeError, ValueError, OverflowError):
            pass
    return 60  # Espera conservadora si el proveedor no informa un valor válido.


def consultar_identidad(
    dni: str,
    sexo: SexoIdentidad,
    secciones: Sequence[SeccionIdentidad] | None = None,
) -> ResultadoIdentidad:
    """Consulta por POST con JSON y devuelve la respuesta sin normalizar.

    No reintenta. Un 207 requiere revisar cada bloque y un 409, revisión humana.
    """
    datos = _consulta(dni, sexo, secciones)
    try:
        url = config("API_RNP")
        clave = config("IDENTIDAD_API_KEY", default="")
        certificado = config("API_RNP_CA_PATH")
    except UndefinedValueError as exc:
        raise ServicioExternoNoConfigurado("No se pudo cargar la configuración de Renaper.") from exc

    with limitar_consulta() as limite:
        try:
            with requests.Session() as session:
                session.trust_env = False
                respuesta = session.post(
                    url,
                    json=datos,
                    headers={"X-API-Key": clave, "Accept": "application/json"},
                    verify=certificado,
                    timeout=TIMEOUT_EXTERNO,
                    allow_redirects=False,
                )
        except requests.exceptions.SSLError as exc:
            raise ServicioExternoError("No se pudo verificar el certificado TLS de Identidad.") from exc
        except (requests.RequestException, OSError) as exc:
            raise ServicioExternoError("No fue posible conectar con Identidad.") from exc

        codigo = respuesta.status_code
        if codigo == 409:
            raise IdentidadRevisionRequerida()
        if codigo == 429:
            segundos = _retry_after(respuesta.headers.get("Retry-After"))
            limite.pausar(segundos)
            raise IdentidadLimiteExcedido(segundos, remoto=True)
        if codigo in (401, 403):
            raise IdentidadHTTPError(codigo, "La clave de Identidad es inválida o no autoriza las secciones solicitadas.")
        if codigo in (502, 503, 504):
            raise IdentidadHTTPError(codigo, "Una fuente de Identidad no está disponible.")
        if codigo not in (200, 207):
            raise IdentidadHTTPError(codigo, f"Identidad respondió con HTTP {codigo}.")
        try:
            cuerpo: object = respuesta.json()
        except ValueError as exc:
            raise ServicioExternoError("Identidad devolvió un JSON inválido.") from exc
        if not isinstance(cuerpo, dict):
            raise ServicioExternoError("Identidad no devolvió un objeto JSON.")
        return ResultadoIdentidad(codigo_http=codigo, datos=cast(JsonObject, cuerpo))


def _numero_historia(valor: JsonValue) -> str | None:
    return str(valor) if type(valor) is int and valor > 0 else None


def _historias_sisros(respuesta: JsonObject) -> tuple[str | None, str | None]:
    bloque = respuesta.get("sisros")
    if not isinstance(bloque, dict) or bloque.get("estado") != "ok":
        return None, None
    coincidencia = bloque.get("match")
    if (
        not isinstance(coincidencia, dict)
        or coincidencia.get("estado") != "VALIDADO_EXACTO"
        or coincidencia.get("vinculado") is not True
    ):
        return None, None
    datos = bloque.get("datos")
    if not isinstance(datos, dict):
        return None, None
    historias = cast(DatosSisrosRNP, datos)
    return _numero_historia(historias.get("numero_hci")), _numero_historia(historias.get("numero_hcf"))


def normalizar_identidad(resultado: ResultadoIdentidad, dni: str, sexo: str) -> DatosDigitalizacion:
    bloque = resultado.datos.get("persona")
    if not isinstance(bloque, dict):
        raise ServicioExternoError("API_RNP no devolvió el bloque de persona.")
    datos = bloque.get("datos")
    revision = datos.get("requiere_revision") if isinstance(datos, dict) else None
    if revision is True:
        raise IdentidadRevisionRequerida()
    if bloque.get("estado") != "ok":
        if resultado.parcial:
            raise IdentidadRespuestaParcial()
        raise ServicioExternoError("API_RNP no pudo verificar los datos de la persona.")
    if revision is not False:
        raise ServicioExternoError("API_RNP no informó si la identidad requiere revisión.")

    persona = cast(DatosPersonaRNP, datos)
    for campo in ("dni", "sexo", "apellido", "nombres", "fecha_nacimiento"):
        valor = persona.get(campo)
        if not isinstance(valor, str) or not valor.strip():
            raise ServicioExternoError("API_RNP no informó todos los datos de identidad requeridos.")

    documento = persona["dni"].strip()
    if not documento.isascii() or not documento.isdigit():
        raise ServicioExternoError("API_RNP devolvió un documento inválido.")
    numero_documento = int(documento)
    if numero_documento != int(dni) or persona["sexo"] != sexo:
        raise ServicioExternoError("API_RNP devolvió datos que no coinciden con la consulta.")
    try:
        nacimiento = date.fromisoformat(persona["fecha_nacimiento"])
    except ValueError as exc:
        raise ServicioExternoError("API_RNP devolvió una fecha de nacimiento inválida.") from exc

    ciudadano = Ciudadano(
        nombre=persona["nombres"].strip(), apellido=persona["apellido"].strip(),
        nroDocumento=numero_documento, sexo=persona["sexo"],
        fechaNacimiento=nacimiento.isoformat(),
    )
    hc, hcf = _historias_sisros(resultado.datos)
    respuesta: DatosDigitalizacion = {**ciudadano.como_dict(), "hc": hc}
    if hcf is not None:
        respuesta["hcf"] = hcf
    return respuesta


def consultar_renaper(dni: str, sexo: str) -> DatosDigitalizacion | None:
    """Devuelve la identidad con HC/HCF; un 404 deja la persona sin validar."""
    try:
        secciones: list[SeccionIdentidad] = ["renaper", "sisros"] if sexo == "X" else ["renaper", "puco", "sisros"]
        try:
            respaldo = consultar_identidad(dni, cast(SexoIdentidad, sexo), secciones=secciones)
        except IdentidadLimiteExcedido as exc:
            if exc.remoto or exc.reintentar_en > 3:
                raise
            # Consultas consecutivas del mismo formulario: esperar el intervalo
            # local una sola vez. No reintentar una petición HTTP ya enviada.
            time.sleep(exc.reintentar_en)
            respaldo = consultar_identidad(dni, cast(SexoIdentidad, sexo), secciones=secciones)
    except ValueError as exc:
        raise ServicioExternoError("Los datos de consulta no son válidos para Identidad.") from exc
    except IdentidadHTTPError as exc:
        if exc.codigo_http != 404:
            raise
        # Sin identidad validada; no interrumpir la consulta de las otras personas.
        logger.info("Identidad respondió HTTP 404; la persona queda sin validar.")
        return None
    return normalizar_identidad(respaldo, dni, sexo)
