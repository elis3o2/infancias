"""Configuración aislada: nunca conecta con la base de producción."""
SECRET_KEY = "solo-pruebas-locales-no-usar-en-produccion"
INSTALLED_APPS = ["src.config.SrcConfig", "django.contrib.auth", "django.contrib.contenttypes", "rest_framework"]
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
AUTH_USER_MODEL = "src.Usuario"
ROOT_URLCONF = "core.urls"
MIDDLEWARE = []
ALLOWED_HOSTS = ["testserver"]
USE_TZ = False
TIME_ZONE = "America/Argentina/Buenos_Aires"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
MIGRATION_MODULES = {"src": None, "auth": None, "contenttypes": None}
TEST_RUNNER = "core.test_runner.UnmanagedModelTestRunner"
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework_simplejwt.authentication.JWTAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
}
INTEGRACION_API_KEY = "clave-solo-para-tests"
INTEGRACION_ARCHIVO_TTL = 900
