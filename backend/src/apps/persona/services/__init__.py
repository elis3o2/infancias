"""Interfaz pública de servicios; las implementaciones se importan entre sí directamente."""

from .CarpetaLegajo import resolver_legajo, resolver_legajos_solicitud
from .Consulta import consultar_personas
from .Contacto import actualizar_domicilio, actualizar_telefono, procesar_datos_persona
from .Persona import buscar_persona
from .ReglasFamiliar import crear_familiar, validar_familiar
from .ReglasNNyA import crear_adolescente, validar_adolescente
from .Historial import buscar_ninos, datos_nino, ninos_historial, registros_identificados, solicitudes_del_nino
from .GrupoFamiliar import grupo_familiar_del_nino


__all__ = [
    "buscar_persona",
    "actualizar_domicilio",
    "actualizar_telefono",
    "procesar_datos_persona",
    "crear_familiar",
    "validar_familiar",
    "crear_adolescente",
    "validar_adolescente",
    "resolver_legajo",
    "resolver_legajos_solicitud",
    "consultar_personas",
    "buscar_ninos",
    "datos_nino",
    "ninos_historial",
    "registros_identificados",
    "solicitudes_del_nino",
    "grupo_familiar_del_nino"
]
