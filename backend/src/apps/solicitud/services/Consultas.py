"""Lectura de solicitudes: visibilidad, filtros y preparación de datos.

Los adaptadores no necesitan conocer las relaciones ni las optimizaciones del ORM.
"""
from django.db.models import Prefetch, QuerySet
from django.db.models.functions import Coalesce

from src.apps.persona.models import Adolescente, RelacionAdolescente
from ..models import Solicitud, SolicitudComentario
from ..permissions import SolicitudPermission


def consultar_solicitudes(persona):
    """Antecedentes no rechazados de una persona, sin filtrar por equipo."""
    if persona is None:
        return Solicitud.objects.none()
    return Solicitud.objects.filter(
        adolescentes__persona=persona, rechazado=False,
    ).select_related("equipo", "motivo").distinct()



def relaciones_solicitud(solicitud: Solicitud):
    return RelacionAdolescente.objects.filter(
        adolescente1__solicitud=solicitud, adolescente2__solicitud=solicitud,
    ).select_related("vinculo").order_by("id")


def familiares_validados_solicitud(solicitud: Solicitud):
    familiares = solicitud.familiares.filter(persona__isnull=False).select_related(
        "persona__legajo__carpeta",
    ).order_by("id")
    personas = []
    ids_personas = set()
    for familiar in familiares:
        if familiar.persona_id not in ids_personas:
            ids_personas.add(familiar.persona_id)
            personas.append(familiar.persona)
    return personas


def titulo_solicitud(solicitud: Solicitud) -> str:
    if solicitud.fecha_hora_admision is None:
        return solicitud.motivo.nombre
    nombres = []
    for adolescente in solicitud.adolescentes.all():
        persona = adolescente.persona or adolescente
        nombre = f"{persona.nombre} {persona.apellido}".strip()
        dni = str(persona.dni).strip() if persona.dni else ""
        if nombre or dni:
            nombres.append(f"{nombre} (DNI: {dni})" if nombre and dni else nombre or f"DNI: {dni}")
    return " · ".join(nombres) or f"Solicitud #{solicitud.pk}"


def legajos_solicitud(solicitud):
    if not solicitud.validado:
        return []
    resultado = []
    for adolescente in solicitud.adolescentes.all():
        persona = adolescente.persona
        if persona is None:
            continue
        legajo = persona.legajo
        resultado.append({
            "id_adolescente": adolescente.pk,
            "nombre": f"{persona.nombre} {persona.apellido}".strip(),
            "legajo": legajo.numero if legajo else None,
            "carpeta": legajo.carpeta.numero if legajo else None,
        })
    return resultado
