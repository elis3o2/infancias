"""Antecedentes locales e identidad externa, sin mutar personas ni filtrar por equipo."""

from collections.abc import Sequence

from django.db.models import Q, QuerySet

from src.apps.api_externa.clases import DatosDigitalizacion
from src.apps.api_externa.services import consultar_digitalizacion

from ..models import Persona, Relacion
from ..types import (
    AdolescenteConsulta,
    ConsultaPersonasResultado,
    FamiliarConsulta,
    PersonaConsultaInput,
)
from .Persona import buscar_persona

CiudadanosConsultados = dict[tuple[str, str], DatosDigitalizacion | None]


def consultar_personas( adolescentes: Sequence[PersonaConsultaInput], familiares: Sequence[PersonaConsultaInput]) -> ConsultaPersonasResultado:
    
    """Devuelve identidad y antecedentes sin esperar al servicio de HCF."""
    ciudadanos: CiudadanosConsultados = {}
    return {
        "adolescentes": [
            _consultar_adolescente(item, ciudadanos=ciudadanos) for item in adolescentes
        ],
        "familiares": [
            _consultar_familiar(item, ciudadanos=ciudadanos) for item in familiares
        ],
        "hcf": [],
    }


def _consultar_ciudadano(dni: str, sexo: str | None, ciudadanos: CiudadanosConsultados | None) -> DatosDigitalizacion | None:
   
    if not sexo:
        return None

    if ciudadanos is None:
        return consultar_digitalizacion(dni=dni, sexo=sexo)

    clave = (dni, sexo)
    if clave not in ciudadanos:
        ciudadanos[clave] = consultar_digitalizacion(dni=dni, sexo=sexo)

    datos = ciudadanos[clave]
    # Cada registro se enriquece por separado, sin modificar el resultado guardado.
    return datos.copy() if datos is not None else None


def _consultar_adolescente(
    data: PersonaConsultaInput,
    *,
    ciudadanos: CiudadanosConsultados | None = None,
) -> AdolescenteConsulta:
    # Solicitud también importa los servicios de persona durante su inicialización.
    from src.apps.solicitud.services.Consultas import consultar_solicitudes

    dni = data["dni"]
    sexo = data["sexo"]

    persona = buscar_persona(dni=dni, sexo=sexo)

    ciudadano = None

    if not persona:
        ciudadano = _consultar_ciudadano(dni, sexo, ciudadanos)

    return {
        "id": data["id"],
        "solicitudes": consultar_solicitudes(persona),
        "persona": persona,
        "ciudadano": ciudadano,
        "relaciones": _consultar_relaciones(persona) if persona else [],
    }


def _consultar_relaciones(persona: Persona) -> QuerySet[Relacion]:
    return Relacion.objects.filter(
        Q(persona_1=persona) | Q(persona_2=persona)
    ).select_related("vinculo", "persona_1", "persona_2")


def _consultar_familiar(
    data: PersonaConsultaInput,
    *,
    ciudadanos: CiudadanosConsultados | None = None,
) -> FamiliarConsulta:

    dni = data["dni"]
    sexo = data["sexo"]

    persona = buscar_persona(dni=dni, sexo=sexo)
    ciudadano = None

    if not persona:
        ciudadano = _consultar_ciudadano(dni, sexo, ciudadanos)

    return {
        "id": data["id"],
        "persona": persona,
        "ciudadano": ciudadano,
        "relaciones": _consultar_relaciones(persona) if persona else [],
    }
