from unittest.mock import patch

from django.db import connection
from django.test import TestCase, override_settings
from django.test.utils import CaptureQueriesContext
from django.urls import reverse
from rest_framework.test import APIClient

from src.models import Equipo, Usuario
from src.apps.persona.models import Adolescente, Familiar, Persona, Relacion, RelacionAdolescente, Vinculo
from src.apps.solicitud.models import Archivo, MotivoSolicitud, Solicitud, SolicitudComentario
from .tokens import crear_hash_archivo


class IntegracionTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.equipo = Equipo.objects.create(nombre="Equipo de prueba")
        cls.motivo = MotivoSolicitud.objects.create(nombre="Consulta")
        cls.usuario = Usuario.objects.create(username="usuario-interno", equipo=cls.equipo)
        cls.persona = cls.crear_persona("001234567", "M", "Nombre validado")
        cls.familiar = cls.crear_persona("20123456", "F", "Familiar validada")
        cls.vinculo = Vinculo.objects.create(nombre="Madre", adolescente=False)
        cls.solicitud = cls.crear_solicitud()
        cls.adolescente = cls.crear_adolescente(cls.solicitud, persona=cls.persona)
        cls.archivo = Archivo.objects.create(
            solicitud=cls.solicitud, nombre="informe.pdf", tipo_mime="application/pdf",
            contenido=b"%PDF-1.4\n\x00\xff\n",
        )
        SolicitudComentario.objects.create(
            solicitud=cls.solicitud, comentario="Seguimiento", usuario=cls.usuario,
            fecha_hora_creacion="2026-12-01T11:00:00", fecha_hora_ultmod="2026-12-01T12:00:00",
        )

    @staticmethod
    def crear_persona(dni, sexo, nombre):
        return Persona.objects.create(
            dni=dni, sexo=sexo, nombre=nombre, apellido="Prueba", fecha_nacimiento="2010-01-02",
            discapacidades=False, consumos_problematicos=False, intentos_de_suicidio=False,
            problemas_socioambientales=False, violencias=False,
        )

    @classmethod
    def crear_solicitud(cls, **extra):
        datos = dict(
            equipo=cls.equipo, motivo=cls.motivo, correo="", telefono="", descripcion="Descripción",
            fecha_hora_creacion="2026-12-01T09:00:00", fecha_hora_entrada="2026-12-01T10:00:00",
            validado=False, rechazado=False,
        )
        datos.update(extra)
        return Solicitud.objects.create(**datos)

    @staticmethod
    def crear_adolescente(solicitud, **extra):
        datos = dict(dni="001234567", sexo="M", nombre="Declarado", apellido="Prueba", fecha_nacimiento="2010-01-02")
        datos.update(extra)
        return Adolescente.objects.create(solicitud=solicitud, **datos)

    def setUp(self):
        self.client = APIClient()
        self.client.credentials(HTTP_X_API_KEY="clave-solo-para-tests")
        self.url = reverse("infancias_api:integracion-persona")

    def consultar(self, **params):
        return self.client.get(self.url, params or {"documento": "001234567", "sexo": "M"})

    def archivo_url(self, token=None):
        return reverse("infancias_api:integracion-archivo", kwargs={"hash": token or crear_hash_archivo(self.archivo)})

    def test_contrato_completo_y_solo_relaciones_persistidas(self):
        Relacion.objects.create(persona_1=self.persona, persona_2=self.familiar, vinculo=self.vinculo)
        # Un vínculo declarado en una solicitud no debe convertirse en relación.
        otro = self.crear_adolescente(self.solicitud, dni="99999999")
        RelacionAdolescente.objects.create(adolescente1=self.adolescente, adolescente2=otro, vinculo=self.vinculo)
        Familiar.objects.create(solicitud=self.solicitud, nombre="Sin validar", apellido="Otra", vinculo=self.vinculo)
        with patch("requests.sessions.Session.request", side_effect=AssertionError("No consultar servicios externos")):
            respuesta = self.consultar()
        self.assertEqual(respuesta.status_code, 200)
        data = respuesta.json()
        self.assertEqual(set(data), {"persona", "solicitudes"})
        self.assertEqual(data["persona"], {
            "nombre": "Nombre validado", "apellido": "Prueba", "fecha_nacimiento": "2010-01-02",
            "relaciones": [{"persona": {"nombre": "Familiar validada", "apellido": "Prueba", "fecha_nacimiento": "2010-01-02"},
                            "vinculo": {"id": self.vinculo.pk, "nombre": "Madre"}}],
        })
        solicitud = data["solicitudes"][0]
        self.assertEqual(set(solicitud), {"fecha_ingreso", "motivo", "descripcion", "comentarios", "equipo", "archivos"})
        self.assertEqual(solicitud["fecha_ingreso"], "2026-12-01T10:00:00")
        self.assertEqual(solicitud["motivo"], "Consulta")
        self.assertEqual(solicitud["equipo"], {"id": self.equipo.pk, "nombre": "Equipo de prueba"})
        self.assertEqual(solicitud["comentarios"], [{"comentario": "Seguimiento", "fecha_hora_creacion": "2026-12-01T11:00:00", "fecha_hora_ultmod": "2026-12-01T12:00:00"}])
        archivo = solicitud["archivos"][0]
        self.assertEqual(set(archivo), {"nombre", "tipo", "tamaño", "code", "hash"})
        self.assertEqual(archivo["tamaño"], len(self.archivo.contenido))
        self.assertEqual(archivo["code"], self.archivo.pk)
        descarga = self.client.get(self.archivo_url(archivo["hash"]), secure=True)
        self.assertEqual(descarga.status_code, 200)
        self.assertEqual(b"".join(descarga.streaming_content), self.archivo.contenido)
        self.assertEqual(descarga["Content-Type"], "application/pdf")
        self.assertIn("attachment", descarga["Content-Disposition"])
        self.assertEqual(descarga["Cache-Control"], "private, no-store")

    def test_relacion_en_sentido_inverso_sin_recursion(self):
        Relacion.objects.create(persona_1=self.familiar, persona_2=self.persona, vinculo=self.vinculo)
        relaciones = self.consultar().json()["persona"]["relaciones"]
        self.assertEqual(relaciones[0]["persona"]["nombre"], "Familiar validada")
        self.assertNotIn("relaciones", relaciones[0]["persona"])

    def test_solicitudes_sin_persona_conservan_identidad_nula(self):
        self.crear_adolescente(self.solicitud, dni="55555555", sexo="X")
        resultado = self.consultar(documento="55555555", sexo="X").json()
        self.assertIsNone(resultado["persona"])
        self.assertEqual(len(resultado["solicitudes"]), 1)

    def test_sin_coincidencias(self):
        self.assertEqual(self.consultar(documento="88888888", sexo="F").json(), {"persona": None, "solicitudes": []})

    def test_persona_sin_solicitudes_ni_relaciones(self):
        resultado = self.consultar(documento=self.familiar.dni, sexo=self.familiar.sexo).json()
        self.assertEqual(resultado["persona"]["relaciones"], [])
        self.assertEqual(resultado["solicitudes"], [])

    def test_familiares_y_adolescentes_no_duplican_solicitudes(self):
        Familiar.objects.create(solicitud=self.solicitud, nombre="Declarado", apellido="Prueba", persona=self.persona)
        self.crear_adolescente(self.solicitud, persona=self.persona)
        segunda = self.crear_solicitud(fecha_hora_entrada=None, rechazado=True)
        Familiar.objects.create(solicitud=segunda, nombre="Declarado", apellido="Prueba", dni=self.persona.dni, sexo="M")
        solicitudes = self.consultar().json()["solicitudes"]
        self.assertEqual(len(solicitudes), 2)
        self.assertIsNone(solicitudes[0]["fecha_ingreso"])
        self.assertEqual(solicitudes[0]["archivos"], [])

    def test_identidad_validada_prevalece_sobre_documento_declarado(self):
        self.adolescente.dni = "11111111"
        self.adolescente.save(update_fields=["dni"])
        self.assertEqual(len(self.consultar().json()["solicitudes"]), 1)
        self.assertEqual(self.consultar(documento="11111111", sexo="M").json()["solicitudes"], [])

    def test_coincidencia_requiere_documento_y_sexo(self):
        self.assertEqual(self.consultar(documento=self.persona.dni, sexo="F").json(), {"persona": None, "solicitudes": []})
        self.assertEqual(self.consultar(documento=self.persona.dni, sexo="m").status_code, 200)

    def test_validacion_de_parametros(self):
        for params in ({}, {"sexo": "M"}, {"documento": "123"}, {"documento": "123", "sexo": "Z"}, {"documento": "12345678901", "sexo": "M"}, {"documento": "12.345", "sexo": "M"}, {"documento": "１２３", "sexo": "M"}):
            with self.subTest(params=params):
                self.assertEqual(self.client.get(self.url, params).status_code, 400)

    def test_api_key_obligatoria_en_ambos_endpoints(self):
        for cabeceras in ({}, {"HTTP_X_API_KEY": "incorrecta"}, {"HTTP_AUTHORIZATION": "Bearer token"}):
            self.client.credentials(**cabeceras)
            with self.subTest(cabeceras=cabeceras), self.assertNumQueries(0):
                self.assertEqual(self.consultar().status_code, 401)
                self.assertEqual(self.client.get(self.archivo_url(), secure=True).status_code, 401)

    @override_settings(INTEGRACION_API_KEY="")
    def test_sin_clave_configurada_no_se_habilita_el_acceso(self):
        self.assertEqual(self.consultar().status_code, 401)

    def test_no_requiere_usuario_y_no_usa_jwt(self):
        self.client.credentials(HTTP_X_API_KEY="clave-solo-para-tests", HTTP_AUTHORIZATION="Bearer vencido")
        self.assertEqual(self.consultar().status_code, 200)

    def test_descarga_http_rechazada_antes_de_acceder_a_la_base(self):
        with self.assertNumQueries(0):
            self.assertEqual(self.client.get(self.archivo_url()).status_code, 403)
            self.assertEqual(self.client.get(self.archivo_url(), HTTP_X_FORWARDED_PROTO="https").status_code, 403)

    @override_settings(SECURE_PROXY_SSL_HEADER=("HTTP_X_FORWARDED_PROTO", "https"))
    def test_proxy_https_configurado(self):
        respuesta = self.client.get(self.archivo_url(), HTTP_X_FORWARDED_PROTO="https")
        self.assertEqual(respuesta.status_code, 200)
        respuesta.close()

    def test_hash_invalido_o_vencido(self):
        with self.assertNumQueries(0):
            self.assertEqual(self.client.get(self.archivo_url("invalido"), secure=True).status_code, 404)
        with patch("django.core.signing.time.time", return_value=1_000_000):
            token = crear_hash_archivo(self.archivo)
        with patch("django.core.signing.time.time", return_value=1_000_901), self.assertNumQueries(0):
            self.assertEqual(self.client.get(self.archivo_url(token), secure=True).status_code, 404)

    def test_archivo_eliminado_o_cambiado_de_solicitud(self):
        url = self.archivo_url()
        self.archivo.solicitud = self.crear_solicitud()
        self.archivo.save(update_fields=["solicitud"])
        self.assertEqual(self.client.get(url, secure=True).status_code, 404)
        url = self.archivo_url()
        self.archivo.delete()
        self.assertEqual(self.client.get(url, secure=True).status_code, 404)

    def test_mime_faltante_y_nombre_sin_directorios(self):
        self.archivo.tipo_mime = None
        self.archivo.nombre = "C:\\privado\\archivo.bin"
        self.archivo.save(update_fields=["tipo_mime", "nombre"])
        respuesta = self.client.get(self.archivo_url(), secure=True)
        self.assertEqual(respuesta["Content-Type"], "application/octet-stream")
        self.assertEqual(respuesta["Content-Disposition"], 'attachment; filename="archivo.bin"')
        respuesta.close()

    def test_numero_de_consultas_acotado_y_blob_no_transferido_en_listado(self):
        for _ in range(3):
            solicitud = self.crear_solicitud()
            self.crear_adolescente(solicitud, persona=self.persona)
            Archivo.objects.create(solicitud=solicitud, nombre="otro.bin", contenido=b"abc")
        with CaptureQueriesContext(connection) as consultas:
            self.assertEqual(self.consultar().status_code, 200)
        self.assertEqual(len(consultas), 5)
        consultas_archivo = [consulta["sql"] for consulta in consultas if 'FROM "archivo"' in consulta["sql"]]
        self.assertEqual(len(consultas_archivo), 1)
        seleccion = consultas_archivo[0].split(" FROM ")[0]
        self.assertIn('LENGTH("archivo"."contenido")', seleccion)
        self.assertEqual(seleccion.count('"archivo"."contenido"'), 1)

    def test_prefijo_de_ruta_y_solo_lectura(self):
        self.assertEqual(self.url, "/formularioinfancias/api/integracion/persona/")
        self.assertEqual(self.consultar().status_code, 200)
        for metodo in ("post", "put", "patch", "delete"):
            self.assertEqual(getattr(self.client, metodo)(self.url).status_code, 405)
            self.assertEqual(getattr(self.client, metodo)(self.archivo_url(), secure=True).status_code, 405)
