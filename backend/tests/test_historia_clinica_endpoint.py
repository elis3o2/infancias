"""La segunda etapa consulta solo HCF, sin repetir identidad ni acceder a la BD."""
from types import SimpleNamespace
from unittest.mock import patch

from django.test import SimpleTestCase
from django.urls import resolve
from rest_framework.test import APIRequestFactory, force_authenticate

from src.apps.api_externa.serializers import ConsultaHistoriaClinicaSerializer
from src.apps.api_externa.services import HistoriaClinica as historia
from src.apps.api_externa.clases import ServicioExternoError, ServicioExternoNoConfigurado
from src.apps.api_externa.views import HistoriaClinicaAPIView
from tests.test_consulta_personas import integrante


class HistoriaClinicaEndpointTests(SimpleTestCase):
    def setUp(self):
        red = patch("requests.sessions.Session.request", side_effect=AssertionError("HTTP real prohibido"))
        red.start()
        self.addCleanup(red.stop)

    def consultar(self, datos=None, *, autenticado=True):
        request = APIRequestFactory().get("/api/externa/historia-clinica/", datos or {})
        if autenticado:
            force_authenticate(request, user=SimpleNamespace(is_authenticated=True, is_superuser=True, equipo_id=1))
        return HistoriaClinicaAPIView.as_view()(request)

    def test_endpoint_esta_registrado(self):
        for ruta in ("/api/externa/historia-clinica/", "/formularioinfancias/api/externa/historia-clinica/"):
            self.assertIs(resolve(ruta, urlconf="core.urls").func.view_class, HistoriaClinicaAPIView)

    def test_consulta_hcf_y_devuelve_salud_e_integrantes_sin_reconsultar_identidad(self):
        datos = {"hcf": 50, "resultados": [integrante(100, "50000001"), integrante(200, "30000001")]}
        with (
            patch("src.apps.api_externa.views.consultar_hcf", return_value=datos) as hcf,
            patch("src.apps.persona.services.Consulta.consultar_digitalizacion") as identidad,
        ):
            respuesta = self.consultar({"hcf": "50"})
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data, datos)
        hcf.assert_called_once_with(hcf=50)
        identidad.assert_not_called()

    def test_respuesta_real_con_hcf_numerica_y_coordenadas_nulas(self):
        # Mismo contrato que el proveedor, sin copiar identidades ni credenciales reales.
        persona = integrante(100, "50000001")
        persona.update(coordXPacienteUltimaAtencion=None, coordYPacienteUltimaAtencion=None,
                       latitud_wgs84=None, longitud_wgs84=None)
        datos = {"hcf": 50, "resultados": [persona]}
        with (
            patch.object(historia, "_url_hcf", return_value="https://hcf.example.test/hcf"),
            patch.object(historia, "config", return_value="clave-de-prueba"),
            patch.object(historia, "_obtener_json", return_value=datos) as proveedor,
        ):
            respuesta = self.consultar({"hcf": 50})
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data, datos)
        self.assertIsInstance(respuesta.data["hcf"], int)
        self.assertIsNone(respuesta.data["resultados"][0]["latitud_wgs84"])
        self.assertEqual(proveedor.call_args.kwargs["params"], {"hcf": 50})
        self.assertEqual(proveedor.call_args.kwargs["timeout"], (10, 60))

    def test_respuesta_con_hcf_texto_y_sin_numero_familiar_en_integrantes(self):
        persona = integrante(100, "50000001")
        persona.pop("numeroHCF")
        persona.update(coordXPacienteUltimaAtencion=None, coordYPacienteUltimaAtencion=None,
                       latitud_wgs84=None, longitud_wgs84=None)
        datos = {"hcf": "3656", "resultados": [persona]}
        with (
            patch.object(historia, "_url_hcf", return_value="https://hcf.example.test/hcf"),
            patch.object(historia, "config", return_value="clave-de-prueba"),
            patch.object(historia, "_obtener_json", return_value=datos) as proveedor,
        ):
            respuesta = self.consultar({"hcf": 3656})
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.data, {"hcf": 3656, "resultados": [persona]})
        self.assertIsInstance(respuesta.data["hcf"], int)
        self.assertEqual(datos["hcf"], "3656")
        self.assertNotIn("numeroHCF", respuesta.data["resultados"][0])
        self.assertEqual(proveedor.call_args.kwargs["params"], {"hcf": 3656})

    def test_sin_historia_es_distinto_de_error_del_proveedor(self):
        with patch("src.apps.api_externa.views.consultar_hcf", return_value=None):
            respuesta = self.consultar({"hcf": 50})
        self.assertEqual(respuesta.status_code, 200)
        self.assertIsNone(respuesta.data)
        for error, estado in ((ServicioExternoError("Timeout"), 502), (ServicioExternoNoConfigurado(), 503)):
            with self.subTest(error=error), patch("src.apps.api_externa.views.consultar_hcf", side_effect=error):
                respuesta = self.consultar({"hcf": 50})
                self.assertEqual(respuesta.status_code, estado)
                self.assertEqual(set(respuesta.data), {"detail"})

    def test_valida_hcf_sin_usar_hci_como_sustituto(self):
        self.assertEqual(set(ConsultaHistoriaClinicaSerializer().fields), {"hcf"})
        for datos in ({}, {"hcf": 0}, {"hcf": -1}, {"hcf": "incorrecto"}, {"hcf": "1.5"},
                      {"hci": 100}, {"dni": "50000001", "sexo": "M"}):
            with self.subTest(datos=datos), patch("src.apps.api_externa.views.consultar_hcf") as hcf:
                self.assertEqual(self.consultar(datos).status_code, 400)
                hcf.assert_not_called()

    def test_no_expone_datos_sin_autenticacion(self):
        with patch("src.apps.api_externa.views.consultar_hcf") as hcf:
            self.assertIn(self.consultar({"hcf": 50}, autenticado=False).status_code, (401, 403))
            hcf.assert_not_called()
