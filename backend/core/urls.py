from django.urls import path, include, re_path
from django.views.generic import RedirectView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from src.views import frontend
from src.serializers import LoginSerializer

api_patterns = [
    path('token/', TokenObtainPairView.as_view(serializer_class=LoginSerializer), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path("", include("src.urls")),
]

urlpatterns = [
    path("", RedirectView.as_view(url="/formularioinfancias/buscar", permanent=False)),
    path("formularioinfancias/api/", include((api_patterns, "infancias_api"))),
    path("formularioinfancias", RedirectView.as_view(url="/formularioinfancias/buscar", permanent=False)),
    path("formularioinfancias/", RedirectView.as_view(url="/formularioinfancias/buscar", permanent=False)),
    re_path(r"^formularioinfancias/(?!(?:api|assets)(?:/|$))[^.]*$", frontend),
]
