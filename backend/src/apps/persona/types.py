"""Contratos internos de persona; los datos de DRF se tipan después de validar."""

from __future__ import annotations

from collections.abc import Iterable
from datetime import date
from typing import TYPE_CHECKING, Any, NotRequired, TypedDict

if TYPE_CHECKING:
    from src.apps.api_externa.clases import DatosDigitalizacion
    from src.apps.solicitud.models import Solicitud

    from .models import Adolescente, Persona, Relacion, Vinculo

    class AdolescenteHistorial(Adolescente):
        """Anotaciones agregadas por las consultas del historial, sin otra tabla."""

        dni_identidad: str
        sexo_identidad: str
        persona_actual_id: int | None
        nombre_actual: str
        apellido_actual: str
        nacimiento_actual: date
        legajo_actual_id: int | None
        numero_legajo: int | None
        numero_carpeta: int | None


# DRF puede incluir fechas, modelos relacionados y estructuras anidadas.
DatosSerializer = dict[str, Any]


class PersonaConsultaInput(TypedDict):
    id: int
    dni: str
    sexo: str | None


class FamiliarConsulta(TypedDict):
    id: int
    persona: Persona | None
    ciudadano: DatosDigitalizacion | None
    relaciones: Iterable[Relacion]


class AdolescenteConsulta(FamiliarConsulta):
    solicitudes: Iterable[Solicitud]


class ConsultaPersonasResultado(TypedDict):
    adolescentes: list[AdolescenteConsulta]
    familiares: list[FamiliarConsulta]
    hcf: list[DatosSerializer]


class PersonaRelacionConsulta(TypedDict):
    nombre: str
    apellido: str
    dni: str
    sexo: str


class RelacionConsulta(TypedDict):
    vinculo: str
    persona: PersonaRelacionConsulta


class FiltrosHistorial(TypedDict, total=False):
    nombre: str
    apellido: str
    dni: str
    legajo: int


class NinoHistorial(TypedDict):
    id: int
    nombre: str
    apellido: str
    dni: str
    sexo: str
    fecha_nacimiento: date
    legajo: int | None
    carpeta: int | None
    validado: bool


class IntegranteGrupoFamiliar(TypedDict):
    id: str
    datos: DatosSerializer
    validado: bool
    vinculos: list[str]
    origenes: list[str]
    solicitudes: list[int]


class GrupoFamiliar(TypedDict):
    persona: DatosSerializer | None
    grupo_familiar: list[IntegranteGrupoFamiliar]


class DatosSalud(TypedDict, total=False):
    hc: int | None
    hcf: int | None
    discapacidades: bool
    consumos_problematicos: bool
    intentos_de_suicidio: bool
    problemas_socioambientales: bool
    violencias: bool


class PersonaValidada(DatosSalud):
    nombre: str
    apellido: str
    dni: str
    sexo: str
    fecha_nacimiento: date


class FamiliarValidado(TypedDict):
    persona: PersonaValidada
    vinculo: Vinculo
    id: NotRequired[int]
    telefono: NotRequired[str | None]
    domicilio: NotRequired[DatosSerializer | None]


class LegajoInput(TypedDict, total=False):
    id: int
    id_insert: int | None
    carpeta_id: int | None


class CarpetaInput(TypedDict, total=False):
    id_insert: int | None
