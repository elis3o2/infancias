"""Grupo familiar del historial, sin modificar los registros consultados."""

from __future__ import annotations

from typing import TYPE_CHECKING, TypeVar

from django.db.models import Q

from src.apps.domicilio.serializers import DomicilioSerializer

from ..models import Adolescente, Familiar, Persona, Relacion, RelacionAdolescente
from ..serializers import FamiliarSerializer, PersonaSerializer
from ..types import DatosSerializer, IntegranteGrupoFamiliar
from ..types import GrupoFamiliar as GrupoFamiliarResultado
from .Historial import registros_identificados

if TYPE_CHECKING:
    from ..types import AdolescenteHistorial

Valor = TypeVar("Valor")


class GrupoFamiliar:
    def __init__(self, adolescente: AdolescenteHistorial) -> None:
        self.identidad = (adolescente.dni_identidad, adolescente.sexo_identidad)
        self.integrantes: dict[str, IntegranteGrupoFamiliar] = {}
        self.personas_serializadas: dict[int, DatosSerializer] = {}

    def datos_persona(self, persona: Persona) -> DatosSerializer:
        if persona.pk not in self.personas_serializadas:
            self.personas_serializadas[persona.pk] = PersonaSerializer(persona).data

        return self.personas_serializadas[persona.pk]

    def agregar(
        self,
        datos: DatosSerializer,
        clave: str,
        origen: str,
        vinculo: str | None = None,
        solicitud: int | None = None,
        validado: bool = False,
    ) -> None:

        dni = datos.get("dni")
        sexo = datos.get("sexo")

        if (dni, sexo) == self.identidad:
            return

        if dni and sexo:
            clave = f"{dni}:{sexo}"

        integrante = self.integrantes.setdefault(
            clave,
            {
                "id": clave,
                "datos": datos,
                "validado": validado,
                "vinculos": [],
                "origenes": [],
                "solicitudes": [],
            },
        )

        if validado and not integrante["validado"]:
            integrante["datos"] = datos
            integrante["validado"] = True

        self._agregar_valor(integrante["vinculos"], vinculo)
        self._agregar_valor(integrante["origenes"], origen)
        self._agregar_valor(integrante["solicitudes"], solicitud)

    @staticmethod
    def _agregar_valor(lista: list[Valor], valor: Valor | None) -> None:
        if valor is not None and valor not in lista:
            lista.append(valor)

    def obtener_integrantes(self) -> list[IntegranteGrupoFamiliar]:
        return sorted(
            self.integrantes.values(),
            key=lambda item: (
                item["datos"].get("apellido", ""),
                item["datos"].get("nombre", ""),
                item["id"],
            ),
        )


def obtener_ids_adolescente(adolescente: AdolescenteHistorial) -> set[int]:
    return set(
        registros_identificados()
        .filter(
            dni_identidad=adolescente.dni_identidad,
            sexo_identidad=adolescente.sexo_identidad,
        )
        .values_list("id", flat=True)
    )


def obtener_persona(adolescente: AdolescenteHistorial) -> Persona | None:
    return (
        Persona.objects.select_related("legajo__carpeta")
        .filter(pk=adolescente.persona_actual_id)
        .first()
    )


def datos_familiar(familiar: Familiar) -> tuple[DatosSerializer, bool]:
    datos = dict(FamiliarSerializer(familiar).data)
    persona = datos.pop("persona")

    if persona:
        datos.update(
            {
                **persona,
                "telefono": persona["telefono"] or familiar.telefono,
                "domicilio": persona["domicilio"] or datos.get("domicilio"),
            }
        )

    return datos, bool(persona)


def agregar_familiares(grupo: GrupoFamiliar, ids: set[int]) -> None:
    familiares = (
        Familiar.objects.filter(adolescente_id__in=ids)
        .select_related(
            "persona__legajo__carpeta",
            "domicilio",
            "vinculo",
        )
        .order_by("-id")
    )

    for familiar in familiares:
        datos, validado = datos_familiar(familiar)

        grupo.agregar(
            datos=datos,
            clave=f"familiar:{familiar.pk}",
            origen="Familiar registrado",
            vinculo=familiar.vinculo.nombre if familiar.vinculo else None,
            solicitud=familiar.solicitud_id,
            validado=validado,
        )


def datos_adolescente(grupo: GrupoFamiliar, adolescente: Adolescente) -> DatosSerializer:
    if adolescente.persona_id:
        return grupo.datos_persona(adolescente.persona)

    return {
        "nombre": adolescente.nombre,
        "apellido": adolescente.apellido,
        "dni": adolescente.dni,
        "sexo": adolescente.sexo,
        "fecha_nacimiento": adolescente.fecha_nacimiento,
        "domicilio": (
            DomicilioSerializer(adolescente.domicilio).data
            if adolescente.domicilio_id
            else None
        ),
    }


def agregar_relaciones_adolescentes(grupo: GrupoFamiliar, ids: set[int]) -> None:
    relaciones = RelacionAdolescente.objects.filter(
        Q(adolescente1_id__in=ids) | Q(adolescente2_id__in=ids)
    ).select_related(
        "adolescente1__persona__legajo__carpeta",
        "adolescente2__persona__legajo__carpeta",
        "adolescente1__domicilio",
        "adolescente2__domicilio",
        "vinculo",
    )

    for relacion in relaciones:
        if relacion.adolescente1_id in ids:
            otro = relacion.adolescente2
        else:
            otro = relacion.adolescente1

        grupo.agregar(
            datos=datos_adolescente(grupo, otro),
            clave=f"adolescente:{otro.pk}",
            origen="Vínculo entre niños, niñas o adolescentes",
            vinculo=relacion.vinculo.nombre,
            solicitud=otro.solicitud_id,
            validado=bool(otro.persona_id),
        )


def agregar_relaciones_personas(grupo: GrupoFamiliar, persona: Persona) -> None:
    relaciones = Relacion.objects.filter(
        Q(persona_1=persona) | Q(persona_2=persona)
    ).select_related(
        "persona_1__legajo__carpeta",
        "persona_2__legajo__carpeta",
        "vinculo",
    )

    for relacion in relaciones:
        if relacion.persona_1_id == persona.pk:
            otro = relacion.persona_2
        else:
            otro = relacion.persona_1

        grupo.agregar(
            datos=grupo.datos_persona(otro),
            clave=f"persona:{otro.pk}",
            origen="Vínculo registrado",
            vinculo=relacion.vinculo.nombre,
            validado=True,
        )


def misma_carpeta(persona: Persona, otro: Persona) -> bool:
    return (
        persona.legajo_id is not None
        and otro.legajo_id is not None
        and persona.legajo.carpeta_id == otro.legajo.carpeta_id
    )


def misma_hcf(persona: Persona, otro: Persona) -> bool:
    return persona.hcf is not None and persona.hcf > 0 and persona.hcf == otro.hcf


def agregar_familiares_por_carpeta_hcf(grupo: GrupoFamiliar, persona: Persona) -> None:
    criterios = Q(pk=persona.pk)

    if persona.legajo_id:
        criterios |= Q(legajo__carpeta_id=persona.legajo.carpeta_id)

    if persona.hcf and persona.hcf > 0:
        criterios |= Q(hcf=persona.hcf)

    familiares = (
        Persona.objects.filter(criterios)
        .exclude(pk=persona.pk)
        .select_related("legajo__carpeta")
    )

    for otro in familiares:
        if misma_carpeta(persona, otro):
            grupo.agregar(
                datos=grupo.datos_persona(otro),
                clave=f"persona:{otro.pk}",
                origen="Misma carpeta familiar",
                validado=True,
            )

        if misma_hcf(persona, otro):
            grupo.agregar(
                datos=grupo.datos_persona(otro),
                clave=f"persona:{otro.pk}",
                origen="Misma historia clínica familiar",
                validado=True,
            )


def grupo_familiar_del_nino(
    adolescente: AdolescenteHistorial,
) -> GrupoFamiliarResultado:
    grupo = GrupoFamiliar(adolescente)
    ids = obtener_ids_adolescente(adolescente)
    persona = obtener_persona(adolescente)
    agregar_familiares(grupo, ids)
    agregar_relaciones_adolescentes(grupo, ids)
    if persona is not None:
        agregar_relaciones_personas(grupo, persona)
        agregar_familiares_por_carpeta_hcf(grupo, persona)
    return {
        "persona": grupo.datos_persona(persona) if persona is not None else None,
        "grupo_familiar": grupo.obtener_integrantes(),
    }
