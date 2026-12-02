from pathlib import Path
from tempfile import TemporaryDirectory
from django.test import TestCase
from unittest.mock import patch

import requests
from decouple import Config, RepositoryEmpty

from src.apps.api_externa.services import Renaper as identidad
from src.apps.api_externa.models import LimiteRenaper
from src.apps.api_externa.clases import (
    IdentidadHTTPError, IdentidadLimiteExcedido, IdentidadRevisionRequerida,
    ServicioExternoError, ServicioExternoNoConfigurado,
)


class ConsultarIdentidadTests(TestCase):
    def setUp(self):
        temporal = TemporaryDirectory()
        self.addCleanup(temporal.cleanup)
        self.directorio = Path(temporal.name)
        self.certificado = self.directorio / "ca.crt"
        self.certificado.write_text("Certificado simulado: no se usa una conexión TLS real.")
        self.variables = {
            "API_RNP": "https://identidad.example.test/v1/consulta",
            "IDENTIDAD_API_KEY": "clave-ficticia",
            "API_RNP_CA_PATH": str(self.certificado),
        }
        configuracion = patch.object(identidad, "config", side_effect=lambda nombre, default=None, **kwargs: self.variables.get(nombre, default))
        configuracion.start()
        self.addCleanup(configuracion.stop)
        red = patch("requests.sessions.Session.request", side_effect=AssertionError("No se permite HTTP real"))
        red.start()
        self.addCleanup(red.stop)
        session = patch.object(identidad.requests, "Session")
        self.session_class = session.start()
        self.addCleanup(session.stop)
        self.session = self.session_class.return_value.__enter__.return_value
        self.respuesta = self.session.post.return_value
        self.respuesta.status_code = 200
        self.respuesta.headers = {}
        self.cuerpo = {
            "estado": "ok", "persona": {"estado": "ok", "datos": {
                "nombres": "PRUEBA", "apellido": "FICTICIA", "dni": "12345678",
                "sexo": "F", "fecha_nacimiento": "2000-01-01", "requiere_revision": False,
            }},
            "coberturas": {"estado": "ok", "datos": []},
            "sisros": {"estado": "sin_datos", "datos": None},
        }
        self.respuesta.json.return_value = self.cuerpo
        reloj = patch("src.apps.api_externa.services.Renaper.time.time", return_value=200000.0)
        self.reloj = reloj.start()
        self.addCleanup(reloj.stop)

    def consultar(self, **kwargs):
        self.reloj.return_value += 4
        return identidad.consultar_identidad("12345678", "F", **kwargs)

    def test_post_json_cabecera_certificado_sin_proxy_ni_redirecciones(self):
        resultado = self.consultar(secciones=["renaper", "puco", "sisros"])
        self.assertFalse(resultado.parcial)
        self.assertEqual(resultado.codigo_http, 200)
        self.assertEqual(resultado.datos, self.cuerpo)
        self.assertFalse(self.session.trust_env)
        self.session.post.assert_called_once_with(
            self.variables["API_RNP"],
            json={"dni": "12345678", "sexo": "F", "secciones": ["renaper", "puco", "sisros"]},
            headers={"X-API-Key": "clave-ficticia", "Accept": "application/json"},
            verify=str(self.certificado), timeout=identidad.TIMEOUT_EXTERNO,
            allow_redirects=False,
        )

    def test_omitir_secciones_mantiene_post_sin_enviar_array(self):
        self.consultar()
        self.session.post.assert_called_once()
        self.session.request.assert_not_called()
        self.session.get.assert_not_called()
        self.assertEqual(self.session.post.call_args.kwargs["json"], {"dni": "12345678", "sexo": "F"})

    def test_consultar_renaper_normaliza_sin_consultar_otros_proveedores(self):
        self.cuerpo["sisros"] = {
            "estado": "ok", "match": {"estado": "VALIDADO_EXACTO", "vinculado": True},
            "datos": {"numero_hci": 100, "numero_hcf": 50},
        }
        resultado = identidad.consultar_renaper("12345678", "F")
        self.assertEqual(resultado, {
            "nombre": "PRUEBA", "apellido": "FICTICIA", "nroDocumento": 12345678,
            "sexo": "F", "fechaNacimiento": "2000-01-01", "hc": "100", "hcf": "50",
        })
        self.session.post.assert_called_once()
        self.assertEqual(self.session.post.call_args.args[0], self.variables["API_RNP"])

    def test_respuesta_parcial_conserva_todos_los_datos_sin_crear_personas(self):
        self.respuesta.status_code = 207
        self.respuesta.json.return_value = {"persona": {"estado": "error", "datos": None}}
        resultado = self.consultar()
        self.assertTrue(resultado.parcial)
        self.assertEqual(resultado.datos, {"persona": {"estado": "error", "datos": None}})

    def test_admite_variables_rnp_y_conserva_clave_identidad(self):
        self.variables["API_RNP"] = "https://rnp.example.test/v1/consulta"
        self.variables["API_RNP_CA_PATH"] = str(self.certificado)
        self.consultar()
        self.assertEqual(self.session.post.call_args.args, (self.variables["API_RNP"],))
        self.assertEqual(self.session.post.call_args.kwargs["verify"], str(self.certificado))
        self.assertEqual(self.session.post.call_args.kwargs["headers"]["X-API-Key"], "clave-ficticia")

    def test_x_no_puede_consultar_puco_ni_omitir_secciones(self):
        for secciones in (None, ["puco"], ["renaper", "puco"]):
            with self.subTest(secciones=secciones), self.assertRaises(ValueError):
                identidad.consultar_identidad("12345678", "X", secciones)
        self.session.post.assert_not_called()
        identidad.consultar_identidad("12345678", "X", ["renaper", "sisros"])
        self.assertEqual(self.session.post.call_args.kwargs["json"]["sexo"], "X")

    def test_validacion_antes_de_consumir_cupo(self):
        for dni, sexo, secciones in (("", "F", None), ("123a", "F", None), ("１２３", "F", None), ("123", "F", [])):
            with self.subTest(dni=dni, sexo=sexo, secciones=secciones), self.assertRaises(ValueError):
                identidad.consultar_identidad(dni, sexo, secciones)
        self.session_class.assert_not_called()
        self.assertFalse(LimiteRenaper.objects.exists())

    def test_configuracion_ausente_no_hace_consultas(self):
        for nombre in ("API_RNP", "API_RNP_CA_PATH"):
            variables = {clave: str(valor) for clave, valor in self.variables.items() if clave != nombre}
            with (
                self.subTest(nombre=nombre),
                patch.dict("os.environ", variables, clear=True),
                patch.object(identidad, "config", Config(RepositoryEmpty())),
                self.assertRaises(ServicioExternoNoConfigurado),
            ):
                self.consultar()
        self.session_class.assert_not_called()
        self.assertFalse(LimiteRenaper.objects.exists())

    def test_url_invalida_informa_error_de_conexion_sin_reintentos(self):
        self.variables["API_RNP"] = "url-invalida"
        self.session.post.side_effect = requests.exceptions.MissingSchema()
        with self.assertRaisesRegex(ServicioExternoError, "No fue posible conectar"):
            self.consultar()
        self.session.post.assert_called_once()
        self.assertEqual(self.session.post.call_args.args[0], "url-invalida")

    def test_409_exige_revision_humana_sin_reintentos(self):
        self.respuesta.status_code = 409
        with self.assertRaises(IdentidadRevisionRequerida):
            self.consultar()
        self.session.post.assert_called_once()
        self.respuesta.json.assert_not_called()

    def test_429_bloquea_consultas_posteriores_durante_retry_after(self):
        self.respuesta.status_code = 429
        self.respuesta.headers = {"Retry-After": "120"}
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            self.consultar()
        self.assertTrue(error.exception.remoto)
        self.assertEqual(error.exception.reintentar_en, 120)
        with self.assertRaises(IdentidadLimiteExcedido) as siguiente:
            self.consultar()
        self.assertFalse(siguiente.exception.remoto)
        self.assertEqual(siguiente.exception.reintentar_en, 116)
        self.session.post.assert_called_once()

    def test_retry_after_admite_fecha_http_y_valores_invalidos(self):
        from datetime import datetime, timezone
        from email.utils import format_datetime
        fecha = format_datetime(datetime.fromtimestamp(self.reloj.return_value + 120, tz=timezone.utc), usegmt=True)
        self.assertEqual(identidad._retry_after(fecha), 120)
        self.assertEqual(identidad._retry_after("0"), 3)
        for valor in (None, "", "invalido", "-1"):
            self.assertEqual(identidad._retry_after(valor), 60)

    def test_tercera_consulta_del_minuto_se_frena_antes_de_hacer_http(self):
        self.consultar()
        self.consultar()
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            self.consultar()
        self.assertFalse(error.exception.remoto)
        self.assertEqual(error.exception.reintentar_en, 52)
        self.assertEqual(self.session.post.call_count, 2)
        self.reloj.return_value += 48
        self.consultar()  # +4: exactamente 60 segundos desde la primera.
        self.assertEqual(self.session.post.call_count, 3)

    def test_un_404_cuenta_para_la_cuota_y_no_se_reintenta(self):
        self.respuesta.status_code = 404
        with self.assertRaises(IdentidadHTTPError) as error:
            self.consultar()
        self.assertEqual(error.exception.codigo_http, 404)
        self.respuesta.json.assert_not_called()
        self.respuesta.status_code = 200
        self.consultar()
        with self.assertRaises(IdentidadLimiteExcedido):
            self.consultar()
        self.assertEqual(self.session.post.call_count, 2)

    def test_errores_http_no_reintentan_ni_exponen_la_clave(self):
        for codigo in (401, 403, 502, 503, 504, 301, 302, 404, 405):
            self.reloj.return_value += 60  # Probar HTTP sin agotar la cuota local.
            with self.subTest(codigo=codigo), self.assertRaises(IdentidadHTTPError) as error:
                self.respuesta.status_code = codigo
                self.consultar()
            self.assertEqual(error.exception.codigo_http, codigo)
            self.assertNotIn("clave-ficticia", str(error.exception))
        self.assertEqual(self.session.post.call_count, 9)

    def test_fallos_tls_y_conexion_no_desactivan_verificacion(self):
        for fallo in (requests.exceptions.SSLError(), requests.Timeout(), requests.ConnectionError(), OSError()):
            self.reloj.return_value += 60
            with self.subTest(fallo=type(fallo)), self.assertRaises(ServicioExternoError):
                self.session.post.side_effect = fallo
                self.consultar()
            self.assertEqual(self.session.post.call_args.kwargs["verify"], str(self.certificado))
        self.assertEqual(self.session.post.call_count, 4)

    def test_json_invalido_se_rechaza(self):
        self.respuesta.json.side_effect = ValueError()
        with self.assertRaises(ServicioExternoError):
            self.consultar()
        self.respuesta.json.side_effect = None
        self.respuesta.json.return_value = []
        with self.assertRaises(ServicioExternoError):
            self.consultar()
