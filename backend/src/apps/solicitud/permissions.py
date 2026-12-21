from django.shortcuts import get_object_or_404
from rest_framework.permissions import BasePermission

from src.permissions import is_admision, is_entrada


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

        if accion in {"list", "retrieve", "validados", "sin_validar", "rechazados"}:
            return True

        if solicitud.equipo_id != usuario.equipo_id:
            return False
        
        if accion in {"validar", "rechazar"}:
            return not solicitud.validado and not solicitud.rechazado and is_entrada(usuario)
        
        if not solicitud.validado or solicitud.rechazado:
            return False
        
        if accion == "editar_comentario":
            comentario = get_object_or_404(
                solicitud.comentarios, pk=view.kwargs["comentario_id"],
            )
            return comentario.usuario_id == usuario.pk
      
        return True
