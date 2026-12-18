from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ConsultaPersonasAPIView, HistorialNinoViewSet, VinculoViewSer

router = DefaultRouter()
router.register("historial", HistorialNinoViewSet, basename="historial-nino")
router.register("vinculo", VinculoViewSer, basename="vinculo")


urlpatterns = [
    path("", include(router.urls)),
    path("ciudadano/", ConsultaPersonasAPIView.as_view(), name="ciudadano"),
]
