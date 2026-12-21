"""Inicio de sesión y permisos en SQLite en memoria, sin servicios externos."""
import unittest

import test_grupo_familiar as fixtures
from django.contrib.auth.models import Group
from django.test import override_settings
from django.urls import resolve
from rest_framework.test import APIRequestFactory
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from src.models import Usuario


class AuthTests(fixtures.GrupoFamiliarTests):
    def setUp(self):
        super().setUp()
        self.enterContext(override_settings(
            ROOT_URLCONF="core.urls",
            PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"],
        ))
        self.usuario = Usuario.objects.create_user(
            username="profesional", password="clave-de-prueba", equipo=self.equipo,
        )

    def login(self, password="clave-de-prueba"):
        path = "/formularioinfancias/api/token/"
        request = APIRequestFactory().post(path, {
            "username": self.usuario.username, "password": password,
        }, format="json")
        return resolve(path).func(request)

    def test_login_devuelve_tokens_y_datos_para_calcular_permisos(self):
        grupo = Group.objects.create(name="entrada")
        self.usuario.groups.add(grupo)
        respuesta = self.login()
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data["groups"], [{"id": grupo.pk, "name": "entrada"}])
        self.assertEqual(respuesta.data["user_id"], self.usuario.pk)
        self.assertEqual(respuesta.data["username"], self.usuario.username)
        self.assertEqual(respuesta.data["equipo_id"], self.equipo.pk)
        self.assertEqual(str(AccessToken(respuesta.data["access"])["user_id"]), str(self.usuario.pk))
        self.assertEqual(str(RefreshToken(respuesta.data["refresh"])["user_id"]), str(self.usuario.pk))

    def test_login_sin_grupos_ni_equipo(self):
        self.usuario.equipo = None
        self.usuario.save()
        respuesta = self.login()
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data["groups"], [])
        self.assertIsNone(respuesta.data["equipo_id"])

    def test_nuevo_login_refleja_los_grupos_actuales(self):
        self.assertEqual(self.login().data["groups"], [])
        grupo = Group.objects.create(name="admision")
        self.usuario.groups.add(grupo)
        self.assertEqual(self.login().data["groups"], [{"id": grupo.pk, "name": "admision"}])
        self.usuario.groups.clear()
        self.assertEqual(self.login().data["groups"], [])

    def test_clave_incorrecta_no_expone_datos_de_sesion(self):
        respuesta = self.login(password="incorrecta")
        self.assertEqual(respuesta.status_code, 401)
        self.assertNotIn("groups", respuesta.data)
        self.assertNotIn("access", respuesta.data)

    def test_usuario_inactivo_no_inicia_sesion(self):
        self.usuario.is_active = False
        self.usuario.save()
        self.assertEqual(self.login().status_code, 401)


if __name__ == "__main__":
    unittest.main()
