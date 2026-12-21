from io import BytesIO
from pathlib import PurePosixPath

from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from src.apps.solicitud.models import Archivo
from .authentication import IntegracionAPIKeyAuthentication, TieneAPIKeyIntegracion
from .serializers import ConsultaIntegracionSerializer
from .services import consultar_historial_local
from .tokens import leer_hash_archivo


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
    def get(self, request):
        consulta = ConsultaIntegracionSerializer(data=request.query_params)
        consulta.is_valid(raise_exception=True)
        return Response(consultar_historial_local(**consulta.validated_data))


class ArchivoIntegracionAPIView(IntegracionAPIView):
    def get(self, request, hash):
        datos = leer_hash_archivo(hash)
        archivo = get_object_or_404(Archivo, pk=datos["archivo"], solicitud_id=datos["solicitud"])
        nombre = PurePosixPath(archivo.nombre.replace("\\", "/")).name or "archivo"
        return FileResponse(
            BytesIO(bytes(archivo.contenido)),
            as_attachment=True,
            filename=nombre,
            content_type=archivo.tipo_mime or "application/octet-stream",
        )
