from decouple import config
from django.utils.crypto import constant_time_compare
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import BasePermission


class IntegracionAPIKeyAuthentication(BaseAuthentication):
    """Credencial de servicio, independiente de usuarios y sesiones JWT."""

    def authenticate(self, request):
        esperada = config("INTEGRACION_API_KEY", default="")
        recibida = request.headers.get("X-API-Key", "")
        if not esperada or not recibida or not constant_time_compare(recibida, esperada):
            raise AuthenticationFailed("API key ausente o inválida.")
        return None, "integracion"

    def authenticate_header(self, request):
        return "ApiKey"


class TieneAPIKeyIntegracion(BasePermission):
    def has_permission(self, request, view):
        return request.auth == "integracion"
