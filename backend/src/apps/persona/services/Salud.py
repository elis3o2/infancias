from collections.abc import Mapping

from ..models import Persona

DATOS_SALUD = (
    "hc",
    "hcf",
    "discapacidades",
    "consumos_problematicos",
    "intentos_de_suicidio",
    "problemas_socioambientales",
    "violencias",
)


def actualizar_salud(persona: Persona, datos: Mapping[str, object]) -> None:
    campos = [campo for campo in DATOS_SALUD if campo in datos]
    for campo in campos:
        setattr(persona, campo, datos[campo])
    if campos:
        persona.save(update_fields=campos)
