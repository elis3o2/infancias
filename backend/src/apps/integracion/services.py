from django.db.models import BigIntegerField, Func, Prefetch, Q, Subquery
from django.db.models.functions import Coalesce

from src.apps.persona.models import Adolescente, Familiar, Persona, Relacion
from src.apps.solicitud.models import Archivo, Solicitud, SolicitudComentario
from .serializers import CatalogoSerializer, PersonaBasicaSerializer, SolicitudIntegracionSerializer


def _solicitudes_identificadas(modelo, documento, sexo):
    # Si se corrigió la identidad al validar, prevalece la persona vinculada.
    return modelo.objects.annotate(
        documento_identidad=Coalesce("persona__dni", "dni"),
        sexo_identidad=Coalesce("persona__sexo", "sexo"),
    ).filter(documento_identidad=documento, sexo_identidad=sexo).values("solicitud_id")


def consultar_historial_local(documento, sexo):
    persona = Persona.objects.filter(dni=documento, sexo=sexo).order_by("id").first()
    datos_persona = None
    if persona is not None:
        datos_persona = dict(PersonaBasicaSerializer(persona).data)
        relaciones = Relacion.objects.filter(
            Q(persona_1=persona) | Q(persona_2=persona),
        ).select_related("persona_1", "persona_2", "vinculo").order_by("id")
        datos_persona["relaciones"] = [
            {
                "persona": PersonaBasicaSerializer(
                    relacion.persona_2 if relacion.persona_1_id == persona.pk else relacion.persona_1,
                ).data,
                "vinculo": CatalogoSerializer(relacion.vinculo).data,
            }
            for relacion in relaciones
        ]

    solicitudes = Solicitud.objects.filter(
        Q(pk__in=Subquery(_solicitudes_identificadas(Adolescente, documento, sexo)))
    ).select_related("motivo", "equipo").prefetch_related(
        Prefetch("comentarios", queryset=SolicitudComentario.objects.order_by("fecha_hora_creacion", "id")),
        Prefetch("archivos", queryset=Archivo.objects.defer("contenido").annotate(
            tamano=Func("contenido", function="LENGTH", output_field=BigIntegerField()),
        ).order_by("id")),
    ).order_by("-fecha_hora_creacion", "-id")
    return {"persona": datos_persona, "solicitudes": SolicitudIntegracionSerializer(solicitudes, many=True).data}
