from django.urls import path

from .views import ArchivoIntegracionAPIView, PersonaIntegracionAPIView


urlpatterns = [
    path("persona/", PersonaIntegracionAPIView.as_view(), name="integracion-persona"),
    path("archivos/<str:token>/", ArchivoIntegracionAPIView.as_view(), name="integracion-archivo"),
]
