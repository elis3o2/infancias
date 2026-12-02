from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.db import DatabaseError, connection, connections
from django.test import TransactionTestCase

from src.apps.api_externa.services import Renaper as identidad
from src.apps.api_externa.services.Renaper import limitar_consulta
from src.apps.api_externa.models import LimiteRenaper
from src.apps.api_externa.clases import IdentidadLimiteExcedido, ServicioExternoError
from src.models import Equipo


class LimitesIdentidadTests(TransactionTestCase):
    @classmethod
    def setUpClass(cls):
        # Usuario referencia esta tabla no administrada, incluso al vaciar la BD.
        with connection.schema_editor() as editor:
            editor.create_model(Equipo)
        super().setUpClass()

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        with connection.schema_editor() as editor:
            editor.delete_model(Equipo)

    def setUp(self):
        reloj = patch("src.apps.api_externa.services.Renaper.time.time", return_value=200000.0)
        self.reloj = reloj.start()
        self.addCleanup(reloj.stop)

    def test_intervalo_persistente_de_tres_segundos(self):
        with limitar_consulta():
            pass
        self.reloj.return_value += 2
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                self.fail("No debe consultar")
        self.assertEqual(error.exception.reintentar_en, 1)
        self.reloj.return_value += 1
        with limitar_consulta():
            pass

    def test_consulta_lenta_y_fallida_tambien_consume_cupo(self):
        with self.assertRaises(RuntimeError):
            with limitar_consulta():
                self.reloj.return_value += 10
                raise RuntimeError("Fallo simulado")
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                pass
        self.assertEqual(error.exception.reintentar_en, 3)
        self.assertEqual(len(LimiteRenaper.objects.get(pk=1).consultas), 1)

    def test_las_consultas_simultaneas_no_se_aceptan(self):
        with limitar_consulta():
            with self.assertRaises(IdentidadLimiteExcedido):
                with limitar_consulta():
                    self.fail("No debe haber dos consultas activas")

    def test_dos_conexiones_no_reservan_la_misma_revision(self):
        LimiteRenaper.objects.create(pk=1)
        barrera = Barrier(2)
        crear_estado = identidad.EstadoLimites

        def leer_al_mismo_tiempo(*args):
            estado = crear_estado(*args)
            barrera.wait(timeout=5)
            return estado

        def consultar():
            try:
                with limitar_consulta():
                    return True
            except (IdentidadLimiteExcedido, ServicioExternoError):
                return False
            finally:
                connections.close_all()

        with patch.object(identidad, "EstadoLimites", side_effect=leer_al_mismo_tiempo), ThreadPoolExecutor(2) as executor:
            resultados = list(executor.map(lambda _: consultar(), range(2)))
        self.assertEqual(sorted(resultados), [False, True])
        self.assertEqual(len(LimiteRenaper.objects.get(pk=1).consultas), 1)

    def test_reserva_abandonada_conserva_consumo_y_expira(self):
        LimiteRenaper.objects.create(pk=1, consultas=[200000.0], bloqueado_hasta=200003.0,
                                     reservado_hasta=200120.0, revision=1)
        with self.assertRaises(IdentidadLimiteExcedido):
            with limitar_consulta():
                self.fail("La reserva sigue activa")
        self.reloj.return_value += 120
        with limitar_consulta():
            self.assertEqual(len(LimiteRenaper.objects.get(pk=1).consultas), 2)
        self.assertEqual(LimiteRenaper.objects.get(pk=1).reservado_hasta, 0)

    def test_una_reserva_vencida_no_sobrescribe_la_siguiente(self):
        with self.assertRaisesRegex(ServicioExternoError, "reserva.*venció"):
            with limitar_consulta():
                self.reloj.return_value += 120
                with limitar_consulta():
                    pass
        registro = LimiteRenaper.objects.get(pk=1)
        self.assertEqual(registro.consultas, [200000.0, 200120.0])
        self.assertEqual(registro.revision, 3)

    def test_finalizar_invalida_una_lectura_concurrente_anterior(self):
        primera = limitar_consulta()
        primera.__enter__()
        self.addCleanup(primera.__exit__, None, None, None)
        self.reloj.return_value += 120
        crear_estado = identidad.EstadoLimites

        def finalizar_despues_de_leer(*args):
            estado = crear_estado(*args)
            primera.__exit__(None, None, None)
            return estado

        with patch.object(identidad, "EstadoLimites", side_effect=finalizar_despues_de_leer):
            with self.assertRaises(IdentidadLimiteExcedido):
                with limitar_consulta():
                    self.fail("No debe reservar con el estado anterior a la finalización")
        registro = LimiteRenaper.objects.get(pk=1)
        self.assertEqual(registro.consultas, [200120.0])
        self.assertEqual(registro.bloqueado_hasta, 200123.0)

    def test_maximo_dos_por_minuto_y_reapertura_en_el_limite(self):
        for _ in range(2):
            with limitar_consulta():
                pass
            self.reloj.return_value += 3
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                self.fail("La tercera consulta no debe enviarse")
        self.assertEqual(error.exception.reintentar_en, 54)
        self.assertEqual(len(LimiteRenaper.objects.get(pk=1).consultas), 2)
        self.reloj.return_value += 53.5
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                pass
        self.assertEqual(error.exception.reintentar_en, 1)
        self.reloj.return_value += 0.5
        with limitar_consulta():
            pass

    def test_maximo_cuarenta_y_ocho_en_veinticuatro_horas(self):
        consultas = [113601.0 + indice * 1200 for indice in range(48)]
        LimiteRenaper.objects.create(pk=1, consultas=consultas)
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                pass
        self.assertEqual(error.exception.reintentar_en, 1)
        self.reloj.return_value += 1
        with limitar_consulta():
            pass
        self.assertEqual(len(LimiteRenaper.objects.get(pk=1).consultas), 48)

    def test_estado_anterior_con_mas_de_dos_por_minuto_se_conserva(self):
        consultas = [199941.0 + indice * 3 for indice in range(20)]
        LimiteRenaper.objects.create(pk=1, consultas=consultas)
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                pass
        self.assertEqual(error.exception.reintentar_en, 55)
        self.assertEqual(LimiteRenaper.objects.get(pk=1).consultas, consultas)
        self.reloj.return_value += 55
        with limitar_consulta():
            pass
        recientes = [fecha for fecha in LimiteRenaper.objects.get(pk=1).consultas
                     if fecha > self.reloj.return_value - 60]
        self.assertEqual(len(recientes), 2)

    def test_estado_anterior_con_mas_de_cuarenta_y_ocho_espera_lo_necesario(self):
        consultas = [113601.0 + indice * 1200 for indice in range(50)]
        LimiteRenaper.objects.create(pk=1, consultas=consultas)
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                pass
        self.assertEqual(error.exception.reintentar_en, 2401)
        self.assertEqual(LimiteRenaper.objects.get(pk=1).consultas, consultas)
        self.reloj.return_value += 1  # Expiró la primera, pero todavía quedan 49.
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                pass
        self.assertEqual(error.exception.reintentar_en, 2400)
        self.reloj.return_value += 2400
        with limitar_consulta():
            pass
        self.assertEqual(len(LimiteRenaper.objects.get(pk=1).consultas), 48)

    def test_base_no_escribible_no_permite_consultar(self):
        LimiteRenaper.objects.create(pk=1)
        with patch("django.db.models.query.QuerySet.update", side_effect=DatabaseError()):
            with self.assertRaises(ServicioExternoError):
                with limitar_consulta():
                    self.fail("No debe consultar sin guardar la reserva")
        self.assertEqual(LimiteRenaper.objects.get(pk=1).consultas, [])

    def test_el_consumo_se_guarda_antes_de_enviar_la_consulta(self):
        with limitar_consulta():
            registro = LimiteRenaper.objects.get(pk=1)
            self.assertEqual(registro.consultas, [200000.0])
            self.assertEqual(registro.reservado_hasta, 200120.0)

    def test_retry_after_persiste_para_las_siguientes_consultas(self):
        with limitar_consulta() as estado:
            estado.pausar(180)
        with self.assertRaises(IdentidadLimiteExcedido) as error:
            with limitar_consulta():
                self.fail("Debe conservar la pausa remota")
        self.assertEqual(error.exception.reintentar_en, 180)
