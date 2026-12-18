import json
from typing import Any, cast

from django.db.models import Case, IntegerField, QuerySet, Value, When
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from src.apps.api_externa.clases import ServicioExternoError
from src.apps.api_externa.errores import respuesta_error_servicio
from src.permissions import ReadOnly

from .models import Vinculo
from .serializers import (
    BusquedaHistorialSerializer,
    ConsultaPersonasResultadoSerializer,
    ConsultaPersonasSerializer,
    GrupoFamiliarSerializer,
    NinoHistorialSerializer,
    SolicitudHistorialSerializer,
    VinculoSerializer,
)
from .services import (
    consultar_personas,
    grupo_familiar_del_nino,
    buscar_ninos,
    datos_nino,
    ninos_historial,
    registros_identificados,
    solicitudes_del_nino,
)

from .types import FiltrosHistorial


class VinculoViewSer(viewsets.ModelViewSet):
    serializer_class = VinculoSerializer
    permission_classes = [ReadOnly]

    def get_queryset(self) -> QuerySet[Vinculo]:
        return Vinculo.objects.annotate(
            orden_otros=Case(
                When(nombre="Otro", then=Value(1)),
                default=Value(0),
                output_field=IntegerField(),
            )
        ).order_by("orden_otros", "nombre")

    def list(self, request: Request, *args: Any, **kwargs: Any) -> Response:
        queryset = self.get_queryset().filter(adolescente=False)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"], url_path="adolescente")
    def adolescente(self, request: Request) -> Response:
        queryset = self.get_queryset().filter(adolescente=True)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class ConsultaPersonasAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request: Request) -> Response:
        try:
            data = {
                campo: json.loads(request.query_params.get(campo, "[]"))
                for campo in ("adolescentes", "familiares")
            }
        except (TypeError, ValueError):
            return Response(
                {"detail": "El formato JSON es inválido."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = ConsultaPersonasSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        try:
            resultado = consultar_personas(**serializer.validated_data)
            return Response(ConsultaPersonasResultadoSerializer(resultado).data)
        except ServicioExternoError as exc:
            return respuesta_error_servicio(exc)


class HistorialPagination(PageNumberPagination):
    page_size = 20


class HistorialNinoViewSet(viewsets.GenericViewSet):
    serializer_class = NinoHistorialSerializer
    lookup_value_regex = "[0-9]+"
    permission_classes = [IsAuthenticated]
    pagination_class = HistorialPagination
    http_method_names = ["get", "head", "options"]

    def list(self, request: Request) -> Response:
        filtros = BusquedaHistorialSerializer(data=request.query_params)
        filtros.is_valid(raise_exception=True)
        consulta = buscar_ninos(cast(FiltrosHistorial, filtros.validated_data))
        pagina = self.paginate_queryset(consulta)
        if pagina is None:
            return Response(
                self.get_serializer(
                    [datos_nino(adolescente) for adolescente in consulta], many=True
                ).data
            )
        return self.get_paginated_response(
            self.get_serializer(
                [datos_nino(adolescente) for adolescente in pagina], many=True
            ).data
        )

    def retrieve(self, request: Request, pk: str | None = None) -> Response:
        original = get_object_or_404(registros_identificados(), pk=pk)
        adolescente = get_object_or_404(
            ninos_historial(),
            dni_identidad=original.dni_identidad,
            sexo_identidad=original.sexo_identidad,
        )
        return Response(
            {
                "nino": NinoHistorialSerializer(datos_nino(adolescente)).data,
                "solicitudes": SolicitudHistorialSerializer(
                    solicitudes_del_nino(adolescente), many=True
                ).data,
                **GrupoFamiliarSerializer(grupo_familiar_del_nino(adolescente)).data,
            }
        )
