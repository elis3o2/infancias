from unittest.mock import patch

from django.test import SimpleTestCase, override_settings
from rest_framework.permissions import IsAuthenticated
from rest_framework.test import APIClient
from rest_framework.views import APIView
from rest_framework_simplejwt.authentication import JWTAuthentication


class GeolocalizacionPublicaTests(SimpleTestCase):
    def setUp(self):
        # Reproduce los valores globales de producción sin conectar servicios reales.
        for atributo, valor in (
            ("permission_classes", [IsAuthenticated]),
            ("authentication_classes", [JWTAuthentication]),
        ):
            parche = patch.object(APIView, atributo, valor)
            parche.start()
            self.addCleanup(parche.stop)
        red = patch("requests.sessions.Session.request", side_effect=AssertionError("HTTP real prohibido"))
        red.start()
        self.addCleanup(red.stop)

    def test_servicios_geograficos_publicos_incluso_con_token_invalido(self):
        casos = (
            ("features", {"domicilio": "San Martín 100"}, "buscar_features_geo"),
            ("direccion", {"codigoCalle": 1, "altura": 100, "bis": False}, "obtener_direccion_geo"),
            ("latitud-longitud", {"punto_x": 1, "punto_y": 2}, "obtener_latitud_longitud_geo"),
        )
        for urls in ("src.apps.domicilio.urls", "src.apps.api_externa.urls"):
            with override_settings(ROOT_URLCONF=urls):
                for accion, parametros, servicio in casos:
                    for token in (None, "Bearer token-vencido-o-invalido"):
                        with self.subTest(urls=urls, accion=accion, token=token):
                            cliente = APIClient()
                            if token:
                                cliente.credentials(HTTP_AUTHORIZATION=token)
                            datos = {"resultado": "ubicación de prueba"}
                            with patch(f"src.apps.api_externa.views.{servicio}", return_value=datos) as consulta:
                                respuesta = cliente.get(f"/geolocalizacion/{accion}/", parametros)
                            self.assertEqual(respuesta.status_code, 200, respuesta.data)
                            self.assertEqual(respuesta.data, datos)
                            consulta.assert_called_once()

    @override_settings(ROOT_URLCONF="src.apps.domicilio.urls")
    def test_entrada_invalida_sigue_validandose_y_no_permite_escritura(self):
        cliente = APIClient()
        for accion, servicio in (
            ("features", "buscar_features_geo"),
            ("direccion", "obtener_direccion_geo"),
            ("latitud-longitud", "obtener_latitud_longitud_geo"),
        ):
            with self.subTest(accion=accion):
                with patch(f"src.apps.api_externa.views.{servicio}") as consulta:
                    ruta = f"/geolocalizacion/{accion}/"
                    self.assertEqual(cliente.get(ruta).status_code, 400)
                    self.assertEqual(cliente.post(ruta, {}, format="json").status_code, 405)
                    consulta.assert_not_called()

    @override_settings(ROOT_URLCONF="src.apps.api_externa.urls")
    def test_consultas_personales_siguen_requiriendo_autenticacion(self):
        cliente = APIClient()
        for ruta in ("/ciudadano/", "/historia-clinica/"):
            with self.subTest(ruta=ruta):
                self.assertEqual(cliente.get(ruta).status_code, 401)
