"""Detalle desde el historial: pruebas en SQLite en memoria, sin servicios externos."""
import unittest
from datetime import datetime
from types import SimpleNamespace
from unittest.mock import patch

import test_grupo_familiar as fixtures
from django.contrib.auth.models import Group
from rest_framework.test import APIRequestFactory, force_authenticate

from src.apps.solicitud.models import Archivo, SolicitudComentario
from src.apps.solicitud.permissions import SolicitudPermission
from src.apps.solicitud.views import ArchivoViewSet, SolicitudViewSet
from src.models import Equipo, Usuario


class SolicitudDetalleTests(fixtures.GrupoFamiliarTests):
    def setUp(self):
        super().setUp()
        self.otro_equipo = Equipo.objects.create(nombre="Otro equipo")
        self.entrada = Group.objects.create(name="entrada")
        self.admision = Group.objects.create(name="admision")
        self.usuario = Usuario.objects.create(username="profesional", equipo=self.equipo)
        self.comentario = SolicitudComentario.objects.create(
            solicitud=self.solicitud, usuario=self.usuario, comentario="Intervención registrada",
            fecha_hora_creacion=datetime(2026, 1, 2), fecha_hora_ultmod=datetime(2026, 1, 2),
        )
        self.archivo = Archivo.objects.create(
            solicitud=self.solicitud, nombre="informe.pdf", tipo_mime="application/pdf", contenido=b"informe",
        )

    def llamar(self, accion="retrieve", metodo="get", datos=None, usuario=True, **kwargs):
        request = getattr(APIRequestFactory(), metodo)("/solicitud/", data=datos or {}, format="json")
        if usuario:
            force_authenticate(request, user=self.usuario)
        if accion not in {"list", "validados", "sin_validar", "rechazados"}:
            kwargs["pk"] = self.solicitud.pk
        return SolicitudViewSet.as_view({metodo: accion})(request, **kwargs)

    def test_detalle_de_otro_equipo_es_completo_y_solo_lectura_en_todos_los_estados(self):
        self.usuario.equipo = self.otro_equipo
        self.usuario.save()
        self.usuario.groups.set([self.entrada, self.admision])
        for validado, rechazado in [(False, False), (True, False), (False, True)]:
            self.solicitud.validado, self.solicitud.rechazado = validado, rechazado
            self.solicitud.save()
            respuesta = self.llamar()
            self.assertEqual(respuesta.status_code, 200)
            self.assertEqual(respuesta.data["id"], self.solicitud.pk)
            self.assertEqual(respuesta.data["adolescentes"][0]["id"], self.nino.pk)
            self.assertEqual(respuesta.data["comentarios"][0]["comentario"], "Intervención registrada")
            self.assertEqual(respuesta.data["archivos"][0]["id"], self.archivo.pk)
            self.assertNotIn("puede_editar", respuesta.data["comentarios"][0])
            self.assertFalse(any(nombre.startswith("puede_") for nombre in respuesta.data))
            respuesta.render()

    def test_permisos_segun_rol_equipo_y_estado(self):
        acciones = {"validar", "rechazar", "comentar", "derivar", "agregar_adolescente", "agregar_familiar"}
        for grupo in [None, self.entrada, self.admision]:
            self.usuario.groups.set([grupo] if grupo else [])
            for validado, rechazado in [(False, False), (True, False), (False, True)]:
                self.solicitud.validado, self.solicitud.rechazado = validado, rechazado
                self.solicitud.save()
                esperadas = set()
                if not rechazado and grupo:
                    if not validado and grupo == self.entrada:
                        esperadas = {"validar", "rechazar"}
                    elif validado:
                        esperadas = {"agregar_adolescente", "agregar_familiar"}
                        if grupo == self.admision:
                            esperadas |= {"comentar", "derivar"}
                respuesta = self.llamar()
                self.assertFalse(any(nombre.startswith("puede_") for nombre in respuesta.data))
                self.assertNotIn("puede_editar", respuesta.data["comentarios"][0])
                for accion in acciones:
                    self.assertEqual(SolicitudPermission().has_object_permission(
                        SimpleNamespace(user=self.usuario), SimpleNamespace(action=accion), self.solicitud,
                    ), accion in esperadas)

    def test_no_permite_mutaciones_de_otro_equipo_aunque_tenga_ambos_roles(self):
        self.usuario.groups.set([self.entrada, self.admision])
        self.usuario.equipo = self.otro_equipo
        self.usuario.save()
        for accion, metodo in [("validar", "put"), ("rechazar", "put"), ("derivar", "put"),
                               ("comentar", "post"), ("agregar_adolescente", "post"),
                               ("agregar_familiar", "post"), ("editar_comentario", "patch")]:
            with self.subTest(accion=accion):
                kwargs = {"comentario_id": self.comentario.pk} if accion == "editar_comentario" else {}
                respuesta = self.llamar(accion, metodo, **kwargs)
                self.assertIn(respuesta.status_code, (403, 404))
                self.assertFalse(SolicitudPermission().has_object_permission(
                    SimpleNamespace(user=self.usuario), SimpleNamespace(action=accion), self.solicitud,
                ))

    def test_comentar_y_editar_siguen_funcionando_y_respetan_autoria(self):
        self.usuario.groups.add(self.admision)
        respuesta = self.llamar("comentar", "post", {"comentario": "Nueva intervención"})
        self.assertEqual(respuesta.status_code, 201)
        self.assertNotIn("puede_editar", respuesta.data)
        respuesta = self.llamar("editar_comentario", "patch", {"comentario": "Corregida"}, comentario_id=respuesta.data["id"])
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data["comentario"], "Corregida")
        self.assertNotIn("puede_editar", respuesta.data)
        otro = Usuario.objects.create(username="otra_persona", equipo=self.equipo)
        self.comentario.usuario = otro
        self.comentario.save()
        self.assertEqual(self.llamar("editar_comentario", "patch", {"comentario": "Cambio"},
                                    comentario_id=self.comentario.pk).status_code, 403)

    def test_derivar_retiro_de_permisos_y_lectura_posterior(self):
        self.usuario.groups.add(self.admision)
        with patch("src.apps.solicitud.views.derivar_solicitud") as derivar:
            self.assertEqual(self.llamar("derivar", "put", {"equipo_id": self.otro_equipo.pk}).status_code, 200)
            derivar.assert_called_once()
        self.solicitud.equipo = self.otro_equipo
        self.solicitud.save()
        respuesta = self.llamar()
        self.assertEqual(respuesta.status_code, 200)
        self.assertNotIn("puede_derivar", respuesta.data)
        self.assertEqual(self.llamar("comentar", "post", {"comentario": "Nuevo"}).status_code, 404)

    def test_listados_siguen_limitados_al_equipo_y_detalle_requiere_autenticacion(self):
        self.assertIn(self.llamar(usuario=False).status_code, (401, 403))
        ajena = self.crear_solicitud()
        ajena.equipo = self.otro_equipo
        ajena.save()
        respuesta = self.llamar("validados")
        self.assertEqual({item["id"] for item in respuesta.data}, {self.solicitud.pk})

    def test_adjuntos_se_descargan_con_autenticacion_desde_otro_equipo(self):
        self.usuario.equipo = self.otro_equipo
        self.usuario.save()
        vista = ArchivoViewSet.as_view({"get": "descargar"})
        request = APIRequestFactory().get("/archivo/")
        self.assertIn(vista(request, pk=self.archivo.pk).status_code, (401, 403))
        force_authenticate(request, user=self.usuario)
        respuesta = vista(request, pk=self.archivo.pk)
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.content, b"informe")


if __name__ == "__main__":
    unittest.main()
