"""Carga inicial del formulario y consulta de identidad antes de validar."""

from typing import Any

from rest_framework import serializers

from src.apps.domicilio.serializers import (
    DomicilioSerializer,
    ReferenciaInstitucionInputSerializer,
)

from ..models import Adolescente
from .validados import (
    VINCULOS_ENTRE_ADOLESCENTES,
    FamiliarSerializer,
)


class FamiliarCreateSerializer(FamiliarSerializer):
    dni = serializers.RegexField(
        regex=r"^[0-9]{7,8}$",
        error_messages={
            "required": "El DNI del familiar es obligatorio.",
            "null": "El DNI del familiar es obligatorio.",
            "blank": "El DNI del familiar es obligatorio.",
            "invalid": "El DNI del familiar debe tener entre 7 y 8 dígitos.",
        },
    )

    class Meta(FamiliarSerializer.Meta):
        exclude = None
        fields = [
            "nombre",
            "apellido",
            "sexo",
            "dni",
            "telefono",
            "domicilio",
            "id_vinculo",
            "vinculo",
            "persona",
        ]


class RelacionAdolescenteCreateSerializer(serializers.Serializer):
    id_temp1 = serializers.CharField(max_length=64)
    id_temp2 = serializers.CharField(max_length=64)
    id_vinculo = serializers.PrimaryKeyRelatedField(
        queryset=VINCULOS_ENTRE_ADOLESCENTES, source="vinculo"
    )


class AdolescenteCreateSerializer(serializers.ModelSerializer):
    domicilio = DomicilioSerializer()
    dni = serializers.CharField(max_length=9)
    id_temp = serializers.CharField(max_length=64, write_only=True)
    familiares = FamiliarCreateSerializer(many=True, required=False)
    referencias_instituciones_data = ReferenciaInstitucionInputSerializer(
        many=True, required=False
    )

    class Meta:
        model = Adolescente
        fields = [
            "id_temp",
            "familiares",
            "referencias_instituciones_data",
            "dni",
            "sexo",
            "nombre",
            "apellido",
            "fecha_nacimiento",
            "escolarizado",
            "domicilio",
        ]

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        attrs["dni"] = attrs["dni"].strip()
        attrs["sexo"] = attrs["sexo"].strip().upper()
        attrs["nombre"] = attrs["nombre"].strip()
        attrs["apellido"] = attrs["apellido"].strip()
        if attrs["sexo"] not in {"M", "F", "X"}:
            raise serializers.ValidationError({"sexo": "El sexo debe ser M, F o X."})
        return attrs
