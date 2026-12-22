from ipaddress import ip_address, ip_network

from django.conf import settings
from rest_framework.permissions import BasePermission


def _direccion(valor):
    # No aceptar zonas IPv6 ni puertos en cabeceras de origen.
    if not isinstance(valor, str) or "%" in valor:
        raise ValueError("Dirección inválida")
    direccion = ip_address(valor.strip())
    return getattr(direccion, "ipv4_mapped", None) or direccion


def _pertenece(direccion, redes):
    return any(direccion in red for red in redes)


class RedInternaIntegracion(BasePermission):
    message = "La consulta de personas solo está disponible desde una red autorizada."

    def has_permission(self, request, view):
        try:
            permitidas = [ip_network(red) for red in getattr(settings, "INTEGRACION_REDES_PERMITIDAS", [])]
            origen = _direccion(request.META.get("REMOTE_ADDR"))
            if any(cabecera in request.META for cabecera in (
                "HTTP_X_FORWARDED_FOR", "HTTP_X_REAL_IP", "HTTP_FORWARDED",
                "HTTP_X_FORWARDED_HOST", "HTTP_X_FORWARDED_PROTO",
            )):
                # Esta API admite solo conexiones directas: nunca confiar en una
                # IP reenviada ni aceptar la IP privada de un proxy como cliente.
                return False
            return _pertenece(origen, permitidas)
        except (ValueError, TypeError):
            # Configuración o dirección inválida: nunca habilitar acceso por defecto.
            return False
