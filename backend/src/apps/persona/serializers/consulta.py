"""Entrada y resultados de las consultas de identidad y antecedentes."""

from typing import Any

from rest_framework import serializers

from ..types import FamiliarConsulta, RelacionConsulta
from .validados import PersonaConsultaSerializer, SolicitudAntecedenteSerializer


class PersonaConsultaInputSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    sexo = serializers.CharField(
        max_length=1,
        required=False,
        allow_null=True,
        allow_blank=True,
    )
    dni = serializers.CharField(max_length=9)

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        attrs["dni"] = attrs["dni"].strip()
        sexo = attrs.get("sexo")
        if sexo:
            sexo = sexo.strip().upper()
            if sexo not in {"M", "F", "X"}:
                raise serializers.ValidationError(
                    {"sexo": "El sexo debe ser M, F o X."}
                )
            attrs["sexo"] = sexo
        else:
            attrs["sexo"] = None
        return attrs


class ConsultaPersonasSerializer(serializers.Serializer):
    adolescentes = PersonaConsultaInputSerializer(many=True)
    familiares = PersonaConsultaInputSerializer(many=True, required=False, default=list)


class FamiliarConsultaSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    persona = PersonaConsultaSerializer(allow_null=True)
    ciudadano = serializers.JSONField(allow_null=True)
    relaciones = serializers.SerializerMethodField()

    def get_relaciones(self, obj: FamiliarConsulta) -> list[RelacionConsulta]:
        resultado: list[RelacionConsulta] = []
        consultada = obj["persona"]
        if consultada is None:
            return resultado
        for relacion in obj["relaciones"]:
            persona = (
                relacion.persona_2
                if relacion.persona_1_id == consultada.id
                else relacion.persona_1
            )
            resultado.append(
                {
                    "vinculo": relacion.vinculo.nombre,
                    "persona": {
                        "nombre": persona.nombre,
                        "apellido": persona.apellido,
                        "dni": persona.dni,
                        "sexo": persona.sexo,
                    },
                }
            )
        return resultado


class AdolescenteConsultaSerializer(FamiliarConsultaSerializer):
    solicitudes = SolicitudAntecedenteSerializer(many=True)


class ConsultaPersonasResultadoSerializer(serializers.Serializer):
    adolescentes = AdolescenteConsultaSerializer(many=True)
    familiares = FamiliarConsultaSerializer(many=True)
    hcf = serializers.ListField()
