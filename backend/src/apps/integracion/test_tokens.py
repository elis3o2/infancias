from types import SimpleNamespace
from unittest.mock import patch

from django.test import SimpleTestCase, override_settings
from rest_framework.exceptions import NotFound

from .tokens import crear_hash_archivo, leer_hash_archivo


@override_settings(ARCHIVO_TIME=7200)
class HashArchivoTests(SimpleTestCase):
    def setUp(self):
        with patch("django.core.signing.time.time", return_value=1_000_000):
            self.token = crear_hash_archivo(SimpleNamespace(pk=1, solicitud_id=2))

    def test_hash_valido_durante_las_dos_horas_configuradas(self):
        for segundos in (0, 901, 7199, 7200):
            with self.subTest(segundos=segundos):
                with patch("django.core.signing.time.time", return_value=1_000_000 + segundos):
                    self.assertEqual(leer_hash_archivo(self.token), {"archivo": 1, "solicitud": 2})

    def test_hash_vencido_devuelve_not_found(self):
        with patch("django.core.signing.time.time", return_value=1_007_201):
            with self.assertRaises(NotFound):
                leer_hash_archivo(self.token)

    @override_settings(ARCHIVO_TIME=60)
    def test_respeta_un_plazo_configurado_distinto(self):
        with patch("django.core.signing.time.time", return_value=1_000_061):
            with self.assertRaises(NotFound):
                leer_hash_archivo(self.token)

    def test_identificador_invalido_devuelve_not_found(self):
        with self.assertRaises(NotFound):
            leer_hash_archivo("identificador-invalido")
