import os
import sys
import django

os.environ.setdefault(
    "DJANGO_SETTINGS_MODULE",
    "core.settings"
)

django.setup()

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group


User = get_user_model()


usuarios = [
    {
        "username": "entrada",
        "password": "entrada",
        "equipo_id": 1,
        "grupo": "entrada",
    },
    {
        "username": "admision",
        "password": "admision",
        "equipo_id": 2,
        "grupo": "admision",
    },
]


for datos in usuarios:
    user, created = User.objects.get_or_create(
        username=datos["username"],
        defaults={
            "equipo_id": datos["equipo_id"],
        },
    )
    # Actualizar datos del usuario
    user.equipo_id = datos["equipo_id"]
    # Establecer contraseña
    user.set_password(datos["password"])
    user.save()
    # Los permisos de solicitudes y datos sensibles se basan en los grupos
    # operativos. Crear/asignar el grupo hace que el bootstrap sea utilizable
    # sin borrar eventuales grupos adicionales del usuario.
    grupo, _ = Group.objects.get_or_create(name=datos["grupo"])
    user.groups.add(grupo)
    accion = "creado" if created else "actualizado"
    print(
        f"Usuario {accion}: "
        f"{user.username} "
        f"(equipo_id={user.equipo_id})"
    )
