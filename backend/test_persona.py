"""Regresiones de persona: env/bin/python backend/test_persona.py.

Reutiliza los datos de prueba y SQLite en memoria de test_grupo_familiar.
No accede a la base configurada ni a servicios externos.
"""

import importlib
import pkgutil
import unittest
from unittest.mock import patch

import test_grupo_familiar as fixtures
from django.test import override_settings
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIRequestFactory, force_authenticate
from src.apps.domicilio.models import Institucion
from src.apps.persona import serializers, services
from src.apps.persona.models import Carpeta, Legajo, Relacion
from src.apps.persona.services.Consulta import consultar_personas
from src.apps.persona.services.GrupoFamiliar import misma_hcf
from src.apps.persona.services.ReferenciasInstitucion import (
    _resolver_referencia_institucion,
)
from src.apps.persona.views import ConsultaPersonasAPIView, HistorialNinoViewSet
from src.models import Usuario


class PersonaTests(fixtures.GrupoFamiliarTests):
    def setUp(self):
        super().setUp()
        self.enterContext(override_settings(ALLOWED_HOSTS=["testserver"]))

    def request(self, url, data=None):
        request = APIRequestFactory().get(url, data=data)
        force_authenticate(
            request, user=Usuario(username="consulta", equipo=self.equipo)
        )
        return request

    def test_todos_los_modulos_y_serializers_se_pueden_importar(self):
        for package in (services, serializers):
            for module in pkgutil.iter_modules(
                package.__path__, package.__name__ + "."
            ):
                importlib.import_module(module.name)
        for name in serializers.__all__:
            cls = getattr(serializers, name)
            if isinstance(cls, type):
                self.assertTrue(cls().fields, name)

    def test_historial_lista_datos_paginados(self):
        view = HistorialNinoViewSet.as_view({"get": "list"})
        response = view(self.request("/persona/historial/", {"dni": self.persona.dni}))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["id"], self.nino.pk)
        self.assertTrue(response.data["results"][0]["validado"])
        response.render()

    def test_historial_rechaza_busqueda_vacia(self):
        response = HistorialNinoViewSet.as_view({"get": "list"})(
            self.request("/persona/historial/")
        )
        self.assertEqual(response.status_code, 400)

    def test_historial_sin_paginacion(self):
        view = HistorialNinoViewSet.as_view({"get": "list"}, pagination_class=None)
        response = view(self.request("/persona/historial/", {"dni": self.persona.dni}))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["id"], self.nino.pk)

    def test_consulta_local_con_relaciones_y_legajo(self):
        carpeta = Carpeta.objects.create(letra="A", id_insert=80)
        self.persona.legajo = Legajo.objects.create(
            carpeta=carpeta, letra="A", id_insert=81
        )
        self.persona.save()
        madre = self.crear_persona("22222222")
        Relacion.objects.create(
            persona_1=madre, persona_2=self.persona, vinculo=self.madre
        )
        with patch(
            "src.apps.persona.services.Consulta.consultar_digitalizacion"
        ) as external:
            result = consultar_personas(
                [{"id": 1, "dni": self.persona.dni, "sexo": "F"}], []
            )
        external.assert_not_called()
        data = serializers.ConsultaPersonasResultadoSerializer(result).data[
            "adolescentes"
        ][0]
        self.assertEqual(data["persona"]["legajo"], 81)
        self.assertEqual(data["persona"]["carpeta"], 80)
        self.assertEqual(data["relaciones"][0]["persona"]["dni"], madre.dni)
        self.assertEqual(data["solicitudes"][0]["id"], self.solicitud.pk)

    def test_consulta_reutiliza_identidad_externa_sin_compartir_diccionario(self):
        citizen = dict(
            nombre="Ana",
            apellido="Prueba",
            nroDocumento=33333333,
            sexo="F",
            fechaNacimiento="2010-01-01",
            hc="10",
        )
        item = {"id": 1, "dni": "33333333", "sexo": "F"}
        with patch(
            "src.apps.persona.services.Consulta.consultar_digitalizacion",
            return_value=citizen,
        ) as external:
            result = consultar_personas([item], [dict(item, id=2)])
        external.assert_called_once_with(dni="33333333", sexo="F")
        result["adolescentes"][0]["ciudadano"]["nombre"] = "Cambio"
        self.assertEqual(result["familiares"][0]["ciudadano"]["nombre"], "Ana")
        self.assertEqual(citizen["nombre"], "Ana")

    def test_consulta_sin_sexo_no_llama_servicio_externo(self):
        serializer = serializers.ConsultaPersonasSerializer(
            data={
                "adolescentes": [{"id": 1, "dni": "33333333"}],
            }
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)
        with patch(
            "src.apps.persona.services.Consulta.consultar_digitalizacion"
        ) as external:
            result = consultar_personas(**serializer.validated_data)
        external.assert_not_called()
        data = serializers.ConsultaPersonasResultadoSerializer(result).data
        self.assertIsNone(data["adolescentes"][0]["ciudadano"])
        self.assertEqual(data["adolescentes"][0]["relaciones"], [])

    def test_endpoint_consulta_valida_json_y_serializa_resultados(self):
        view = ConsultaPersonasAPIView.as_view()
        response = view(self.request("/persona/ciudadano/", {"adolescentes": "["}))
        self.assertEqual(response.status_code, 400)
        response = view(
            self.request(
                "/persona/ciudadano/",
                {
                    "adolescentes": '[{"id":1,"dni":"11111111","sexo":"F"}]',
                },
            )
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["adolescentes"][0]["persona"]["dni"], self.persona.dni
        )
        response.render()

    def test_validacion_familiar_con_formato_invalido_devuelve_error(self):
        for value in (None, 1, "texto", []):
            with self.subTest(value=value):
                serializer = serializers.FamiliarValidateSerializer(data=value)
                self.assertFalse(serializer.is_valid())

    def test_referencia_invalida_en_cache_devuelve_error_de_validacion(self):
        with self.assertRaises(ValidationError):
            _resolver_referencia_institucion(
                {"id_temp": "uno", "id": 12}, {"uno": Institucion(pk=12)}
            )

    def test_no_agrupa_historias_clinicas_no_positivas(self):
        for value in (None, 0, -1):
            self.persona.hcf = value
            self.assertIs(misma_hcf(self.persona, self.persona), False)

    def test_grupo_serializa_el_contrato_del_servicio(self):
        result = serializers.GrupoFamiliarSerializer(self.grupo()).data
        self.assertEqual(result["persona"]["id"], self.persona.pk)
        self.assertEqual(result["grupo_familiar"], [])


if __name__ == "__main__":
    unittest.main()
