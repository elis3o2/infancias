from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from ..models import Solicitud, SolicitudComentario


@transaction.atomic
def crear_comentario(solicitud: Solicitud, usuario, texto: str) -> SolicitudComentario:
    solicitud = Solicitud.objects.select_for_update().get(pk=solicitud.pk)
    fecha = timezone.now()
    return SolicitudComentario.objects.create(
        solicitud=solicitud, usuario=usuario, comentario=texto,
        fecha_hora_creacion=fecha, fecha_hora_ultmod=fecha,
    )


@transaction.atomic
def editar_comentario(solicitud: Solicitud, comentario_id: int, usuario, texto: str) -> SolicitudComentario:

    solicitud = Solicitud.objects.select_for_update().get(pk=solicitud.pk)
    comentario = get_object_or_404(
        SolicitudComentario.objects.select_for_update().select_related("usuario", "solicitud"),
        pk=comentario_id, solicitud=solicitud,
    )

    if comentario.comentario != texto:
        comentario.comentario = texto
        comentario.fecha_hora_ultmod = timezone.now()
        comentario.save(update_fields=["comentario", "fecha_hora_ultmod"])

    return comentario
