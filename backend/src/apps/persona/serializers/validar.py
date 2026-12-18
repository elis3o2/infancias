"""Datos recibidos para validar identidades y asignar legajos."""

from typing import Any

from rest_framework import serializers

from src.apps.domicilio.serializers import DomicilioSerializer

from .validados import VINCULOS_FAMILIARES, SaludDatosSerializer


class LegajoInputSerializer(serializers.Serializer):
    id = serializers.IntegerField(required=False, min_value=1)
    id_insert = serializers.IntegerField(required=False, allow_null=True, min_value=1)
    carpeta_id = serializers.IntegerField(required=False, allow_null=True, min_value=1)


class PersonaValidateSerializer(SaludDatosSerializer):
    nombre = serializers.CharField(max_length=32)
    apellido = serializers.CharField(max_length=32)
    dni = serializers.CharField(max_length=9)
    sexo = serializers.ChoiceField(choices=("M", "F", "X"))
    fecha_nacimiento = serializers.DateField()


class FamiliarValidateSerializer(serializers.Serializer):
    id = serializers.IntegerField(required=False, min_value=1)
    persona = PersonaValidateSerializer()
    vinculo = serializers.PrimaryKeyRelatedField(
        queryset=VINCULOS_FAMILIARES, required=False
    )
    id_vinculo = serializers.PrimaryKeyRelatedField(
        queryset=VINCULOS_FAMILIARES, source="vinculo", required=False, write_only=True
    )
    telefono = serializers.CharField(
        max_length=16, required=False, allow_blank=True, allow_null=True
    )
    domicilio = DomicilioSerializer(required=False, allow_null=True)

    def to_internal_value(self, data: Any) -> dict[str, Any]:
        if isinstance(data, dict) and "vinculo" in data and "id_vinculo" in data:
            raise serializers.ValidationError(
                {"vinculo": "Envíe vinculo o id_vinculo, no ambos."}
            )
        return super().to_internal_value(data)

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        if attrs.get("vinculo") is None:
            raise serializers.ValidationError({"vinculo": "El vínculo es obligatorio."})
        return attrs


class PersonaRelacionSerializer(serializers.Serializer):
    # Si referencia un familiar ya cargado en la solicitud.
    id_familiar = serializers.IntegerField(required=False, allow_null=True)
    dni = serializers.CharField(max_length=9)
    sexo = serializers.CharField(max_length=1)
    nombre = serializers.CharField(max_length=32)
    apellido = serializers.CharField(max_length=32)
    fecha_nacimiento = serializers.DateField()
    id_vinculo = serializers.IntegerField(required=False, allow_null=True, min_value=1)
    # Algunos formularios aún mandan el objeto Vinculo completo.
    vinculo = serializers.JSONField(required=False, allow_null=True, write_only=True)
    legajo = LegajoInputSerializer(required=False, allow_null=True)
    telefono = serializers.CharField(
        max_length=16, required=False, allow_null=True, allow_blank=True
    )
    domicilio = DomicilioSerializer(required=False, allow_null=True)
    salud = SaludDatosSerializer(required=False, write_only=True)

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        attrs["dni"] = attrs["dni"].strip()
        attrs["sexo"] = attrs["sexo"].strip().upper()
        attrs["nombre"] = attrs["nombre"].strip()
        attrs["apellido"] = attrs["apellido"].strip()
        if attrs["sexo"] not in {"M", "F", "X"}:
            raise serializers.ValidationError({"sexo": "El sexo debe ser M, F o X."})

        telefono = attrs.get("telefono")
        if isinstance(telefono, str):
            attrs["telefono"] = telefono.strip() or None

        vinculo = attrs.pop("vinculo", None)
        if attrs.get("id_vinculo") is None and isinstance(vinculo, dict):
            vinculo_id = vinculo.get("id")
            if vinculo_id is not None:
                attrs["id_vinculo"] = self.fields["id_vinculo"].run_validation(
                    vinculo_id
                )

        salud = attrs.pop("salud", None)
        if salud is not None:
            attrs.update(salud)

        return attrs


class AdolescenteValidateSerializer(serializers.Serializer):
    id = serializers.IntegerField(min_value=1)
    persona = PersonaValidateSerializer()
    familiares = FamiliarValidateSerializer(many=True, required=False)
    legajo = LegajoInputSerializer(required=False, allow_null=True)
