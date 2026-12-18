"""Pruebas aisladas: ejecutar con env/bin/python backend/test_grupo_familiar.py.

Usa SQLite en memoria; nunca carga la configuración ni la base de producción.
"""
import unittest
from datetime import datetime

from django.conf import settings

settings.configure(
    SECRET_KEY="prueba-local", USE_TZ=False,
    INSTALLED_APPS=["django.contrib.auth", "django.contrib.contenttypes", "src.config.SrcConfig"],
    AUTH_USER_MODEL="src.Usuario",
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
)

import django
django.setup()

from django.apps import apps
from django.db import connection, transaction
from src.models import Equipo, Usuario
from src.apps.solicitud.models import MotivoSolicitud, Solicitud
from src.apps.persona.models import (
    Adolescente, Carpeta, Familiar, Legajo, Persona, PersonaTelefono, Relacion,
    RelacionAdolescente, Vinculo,
)
from src.apps.persona.services.Historial import ninos_historial
from src.apps.persona.services.GrupoFamiliar import grupo_familiar_del_nino
from src.apps.persona.views import HistorialNinoViewSet
from rest_framework.test import APIRequestFactory, force_authenticate


class GrupoFamiliarTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with connection.schema_editor() as schema:
            for model in apps.get_models():
                schema.create_model(model)

    def setUp(self):
        self.atomic = transaction.atomic()
        self.atomic.__enter__()
        self.addCleanup(self.rollback)
        self.equipo = Equipo.objects.create(nombre="Equipo de prueba")
        self.motivo = MotivoSolicitud.objects.create(nombre="Consulta")
        self.madre = Vinculo.objects.create(nombre="Madre", adolescente=False)
        self.hermano = Vinculo.objects.create(nombre="Hermano", adolescente=True)
        self.solicitud = self.crear_solicitud()
        self.persona = self.crear_persona("11111111", hcf=100, hc=101)
        self.nino = self.crear_nino(self.solicitud, self.persona)

    def rollback(self):
        transaction.set_rollback(True)
        self.atomic.__exit__(None, None, None)

    def crear_solicitud(self):
        return Solicitud.objects.create(equipo=self.equipo, motivo=self.motivo,
            correo="", telefono="", fecha_hora_creacion=datetime(2026, 1, 1), validado=True, rechazado=False)

    def crear_persona(self, dni, **campos):
        datos = dict(nombre="Persona", apellido="Prueba", sexo="F", fecha_nacimiento="2010-01-01",
            discapacidades=False, consumos_problematicos=False, intentos_de_suicidio=False,
            problemas_socioambientales=False, violencias=False)
        datos.update(campos)
        return Persona.objects.create(dni=dni, **datos)

    def crear_nino(self, solicitud, persona=None, **campos):
        datos = dict(nombre="Niña", apellido="Prueba", sexo="F", dni="11111111", fecha_nacimiento="2010-01-01")
        if persona:
            datos.update(dni=persona.dni, sexo=persona.sexo)
        datos.update(campos)
        return Adolescente.objects.create(solicitud=solicitud, persona=persona, **datos)

    def grupo(self):
        return grupo_familiar_del_nino(ninos_historial().get(dni_identidad="11111111", sexo_identidad="F"))

    def test_reune_solicitudes_sin_duplicar_y_conserva_contacto_salud(self):
        madre = self.crear_persona("22222222", nombre="Madre", hc=102, hcf=100, discapacidades=True)
        PersonaTelefono.objects.create(persona=madre, telefono="3410000000", fecha_carga=datetime(2026, 1, 1))
        anterior = self.nino
        posterior = self.crear_nino(self.crear_solicitud())  # Sigue pendiente, pero ya existe identidad validada.
        for nino, persona in ((anterior, madre), (posterior, None)):
            Familiar.objects.create(adolescente=nino, solicitud=nino.solicitud, persona=persona,
                nombre="Declarado", apellido="Prueba", dni=madre.dni, sexo=madre.sexo, vinculo=self.madre)
        Relacion.objects.create(persona_1=madre, persona_2=self.persona, vinculo=self.madre)
        resultado = self.grupo()
        self.assertEqual(resultado["persona"]["id"], self.persona.pk)
        self.assertEqual(len(resultado["grupo_familiar"]), 1)
        integrante = resultado["grupo_familiar"][0]
        self.assertEqual(integrante["datos"]["nombre"], "Madre")
        self.assertEqual(integrante["datos"]["telefono"], "3410000000")
        self.assertTrue(integrante["datos"]["discapacidades"])
        self.assertEqual(set(integrante["solicitudes"]), {anterior.solicitud_id, posterior.solicitud_id})
        self.assertEqual(integrante["vinculos"], ["Madre"])

    def test_no_incluye_familiares_de_otro_nino_de_la_misma_solicitud(self):
        otro = self.crear_nino(self.solicitud, dni="33333333")
        Familiar.objects.create(adolescente=otro, solicitud=self.solicitud,
            nombre="Otro familiar", apellido="Prueba", dni="44444444", sexo="F")
        self.assertEqual(self.grupo()["grupo_familiar"], [])

    def test_incluye_vinculos_entre_ninos_en_ambas_direcciones(self):
        for dni, inversa in (("22222222", False), ("33333333", True)):
            otro = self.crear_nino(self.solicitud, dni=dni)
            RelacionAdolescente.objects.create(adolescente1=otro if inversa else self.nino,
                adolescente2=self.nino if inversa else otro, vinculo=self.hermano)
        grupo = self.grupo()["grupo_familiar"]
        self.assertEqual({item["datos"]["dni"] for item in grupo}, {"22222222", "33333333"})
        self.assertTrue(all(item["vinculos"] == ["Hermano"] for item in grupo))

    def test_incluye_carpeta_e_historia_sin_inventar_vinculos(self):
        carpeta = Carpeta.objects.create(letra="A", id_insert=44)
        self.persona.legajo = Legajo.objects.create(carpeta=carpeta, letra="A")
        self.persona.save()
        self.crear_persona("22222222", legajo=Legajo.objects.create(carpeta=carpeta, letra="B"))
        self.crear_persona("33333333", hcf=100)
        self.crear_persona("44444444", hcf=200)
        grupo = self.grupo()["grupo_familiar"]
        self.assertEqual({item["datos"]["dni"] for item in grupo}, {"22222222", "33333333"})
        self.assertTrue(all(item["vinculos"] == [] for item in grupo))

    def test_familiares_sin_documento_no_se_fusionan_por_nombre(self):
        for _ in range(2):
            Familiar.objects.create(adolescente=self.nino, solicitud=self.solicitud, nombre="Ana", apellido="Prueba")
        self.assertEqual(len(self.grupo()["grupo_familiar"]), 2)

    def test_endpoint_es_lectura_autenticada_y_acepta_enlace_anterior(self):
        self.crear_nino(self.crear_solicitud())
        vista = HistorialNinoViewSet.as_view({"get": "retrieve"})
        request = APIRequestFactory().get(f"/persona/historial/{self.nino.pk}/")
        self.assertIn(vista(request, pk=self.nino.pk).status_code, (401, 403))
        usuario = Usuario.objects.create(username="prueba", equipo=self.equipo)
        force_authenticate(request, user=usuario)
        respuesta = vista(request, pk=self.nino.pk)
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(len(respuesta.data["solicitudes"]), 2)
        self.assertEqual(respuesta.data["persona"]["id"], self.persona.pk)
        self.assertEqual(respuesta.data["grupo_familiar"], [])
        respuesta.render()  # Comprueba también que fechas y datos son serializables.


if __name__ == "__main__":
    unittest.main()
