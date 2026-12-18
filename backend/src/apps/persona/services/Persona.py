"""Identidad local y actualización de los datos de salud recibidos."""

from ..models import Persona
from ..types import PersonaValidada
from .Salud import DATOS_SALUD


def buscar_persona(dni: str, sexo: str | None = None) -> Persona | None:
    consulta = Persona.objects.filter(dni=dni)
    if sexo:
        consulta = consulta.filter(sexo=sexo)
    return consulta.order_by("id").first()


def _crear_persona_validada(datos: PersonaValidada) -> Persona:
    """Crea con los datos recibidos por PersonaValidateSerializer, sin repetir APIs."""
    datos_salud: dict[str, object] = {
        campo: False for campo in DATOS_SALUD if campo not in ("hc", "hcf")
    }
    datos_salud.update(
        {campo: valor for campo, valor in datos.items() if campo in DATOS_SALUD}
    )
    return Persona.objects.create(
        nombre=datos["nombre"],
        apellido=datos["apellido"],
        sexo=datos["sexo"],
        dni=datos["dni"],
        fecha_nacimiento=datos["fecha_nacimiento"],
        legajo=None,
        **datos_salud,
    )
