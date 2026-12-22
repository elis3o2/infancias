from io import BytesIO
from pathlib import PurePosixPath

from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from src.apps.solicitud.models import Archivo
from .authentication import IntegracionAPIKeyAuthentication, TieneAPIKeyIntegracion
from .permissions import RedInternaIntegracion
from .serializers import ConsultaIntegracionSerializer
from .services import consultar_historial_local
from .tokens import leer_token_archivo


class IntegracionAPIView(APIView):
    authentication_classes = [IntegracionAPIKeyAuthentication]
    permission_classes = [TieneAPIKeyIntegracion]
    http_method_names = ["get", "head", "options"]

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response


class PersonaIntegracionAPIView(IntegracionAPIView):
    permission_classes = [TieneAPIKeyIntegracion, RedInternaIntegracion]

    def get(self, request):
        consulta = ConsultaIntegracionSerializer(data=request.query_params)
        consulta.is_valid(raise_exception=True)
        return Response(consultar_historial_local(**consulta.validated_data))


class ArchivoIntegracionAPIView(IntegracionAPIView):
    # El permiso de descarga es el token firmado y vigente, no la clave del servicio.
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, token):
        datos = leer_token_archivo(token)
        archivo = get_object_or_404(Archivo, pk=datos["archivo"], solicitud_id=datos["solicitud"])
        nombre = PurePosixPath(archivo.nombre.replace("\\", "/")).name or "archivo"
        return FileResponse(
            BytesIO(bytes(archivo.contenido)),
            as_attachment=True,
            filename=nombre,
            content_type=archivo.tipo_mime or "application/octet-stream",
        )
