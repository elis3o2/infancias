from django.conf import settings
from django.core import signing
from rest_framework.exceptions import NotFound


SALT_ARCHIVO = "infancias.integracion.archivo.v1"


def crear_hash_archivo(archivo):
    # El identificador firmado permite descargar sin agregar columnas a archivo.
    return signing.dumps(
        {"archivo": archivo.pk, "solicitud": archivo.solicitud_id},
        salt=SALT_ARCHIVO,
    )


def leer_hash_archivo(token):
    try:
        datos = signing.loads(
            token, salt=SALT_ARCHIVO,
            max_age=settings.INTEGRACION_ARCHIVO_TTL,
        )
        if not isinstance(datos, dict) or any(
            type(datos.get(campo)) is not int or datos[campo] < 1
            for campo in ("archivo", "solicitud")
        ):
            raise ValueError("Identificador inválido")
        return datos
    except (signing.BadSignature, ValueError, TypeError) as exc:
        raise NotFound("Archivo inexistente o identificador vencido.") from exc
