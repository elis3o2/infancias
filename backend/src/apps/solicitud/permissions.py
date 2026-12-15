from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.permissions import BasePermission

from src.permissions import is_admision, is_entrada
from .constantes import ID_ADMISION, ID_ENTRADA


class SolicitudPermission(BasePermission):
    def has_permission(self, request, view):
        usuario = request.user
        accion = view.action

        if accion == "create":
            return True

        if not usuario or not usuario.is_authenticated:
            return False

        if accion in {"list", "retrieve", "validados",  "sin_validar", "rechazados"}:
            return True 

        if accion in {"validar", "rechazar"}:
            return is_entrada(usuario)

        if accion in {"comentar", "derivar", "editar_comentario"}:
            return is_admision(usuario)

        if accion in {"agregar_adolescente", "agregar_familiar"}:
            return is_entrada(usuario) or is_admision(usuario)

        return False

    def has_object_permission(self, request, view, solicitud):
        usuario = request.user
        accion = view.action

        if accion == "create":
            return True

        if not usuario or not usuario.is_authenticated:
            return False

        if accion in {"list", "retrieve", "validados"}:
            return True


        if accion in {"validar", "rechazar"}:
            if solicitud.validado or solicitud.rechazado:
                return False

        if accion in {"comentar", "derivar", "editar_comentario", "agregar_adolescente", "agregar_familiar"}:
            if not solicitud.validado or solicitud.rechazado:
                return False

        if accion in {"comentar", "derivar", "editar_comentario"}:
            if not is_admision(usuario):
                return False

            if accion == "editar_comentario":
                comentario = get_object_or_404(
                    solicitud.comentarios, pk=view.kwargs["comentario_id"],
                )
                return comentario.usuario_id == usuario.pk

            return True

        if accion in {"validar", "rechazar"}:
            return is_entrada(usuario)

        if accion in {"agregar_adolescente", "agregar_familiar"}:
            return is_entrada(usuario) or is_admision(usuario)

        return False
