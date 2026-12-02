"""Carga inicial del formulario y consulta de identidad antes de validar."""
from rest_framework import serializers

from src.apps.domicilio.serializers import (
    DomicilioSerializer, ReferenciaInstitucionInputSerializer,
)
from ..models import Adolescente
from .validados import (
    FamiliarSerializer, PersonaConsultaSerializer, SolicitudAntecedenteSerializer,
    VINCULOS_ENTRE_ADOLESCENTES,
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
        fields = ["nombre", "apellido", "sexo", "dni", "telefono", "domicilio",
                  "id_vinculo", "vinculo", "persona"]


class RelacionAdolescenteCreateSerializer(serializers.Serializer):
    id_temp1 = serializers.CharField(max_length=64)
    id_temp2 = serializers.CharField(max_length=64)
    id_vinculo = serializers.PrimaryKeyRelatedField(
        queryset=VINCULOS_ENTRE_ADOLESCENTES, source="vinculo")


class AdolescenteCreateSerializer(serializers.ModelSerializer):
    domicilio  = DomicilioSerializer()
    dni = serializers.CharField(max_length=9)
    id_temp = serializers.CharField(max_length=64, write_only=True)
    familiares = FamiliarCreateSerializer(many=True, required=False)
    referencias_instituciones_data = ReferenciaInstitucionInputSerializer(
        many=True, required=False)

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


    def validate(self, attrs):
        attrs["dni"] = attrs["dni"].strip()
        attrs["sexo"] = attrs["sexo"].strip().upper()
        attrs["nombre"] = attrs["nombre"].strip()
        attrs["apellido"] = attrs["apellido"].strip()
        if attrs["sexo"] not in {"M", "F", "X"}:
            raise serializers.ValidationError({"sexo": "El sexo debe ser M, F o X."})
        return attrs


class PersonaConsultaInputSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    sexo = serializers.CharField(
        max_length=1,
        required=False,
        allow_null=True,
        allow_blank=True,
    )
    dni = serializers.CharField(max_length=9)

    def validate(self, attrs):
        attrs["dni"] = attrs["dni"].strip()
        sexo = attrs.get("sexo")
        if sexo:
            sexo = sexo.strip().upper()
            if sexo not in {"M", "F", "X"}:
                raise serializers.ValidationError({"sexo": "El sexo debe ser M, F o X."})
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

    def get_relaciones(self, obj):
        resultado = []
        for relacion in obj["relaciones"]:
            persona = (
                relacion.persona_2
                if relacion.persona_1_id == obj["persona"].id
                else relacion.persona_1
            )
            resultado.append({
                "vinculo": relacion.vinculo.nombre,
                "persona": {
                    "nombre": persona.nombre,
                    "apellido": persona.apellido,
                    "dni": persona.dni,
                    "sexo": persona.sexo,
                },
            })
        return resultado


class AdolescenteConsultaSerializer(FamiliarConsultaSerializer):
    solicitudes = SolicitudAntecedenteSerializer(many=True)


class ConsultaPersonasResultadoSerializer(serializers.Serializer):
    adolescentes = AdolescenteConsultaSerializer(many=True)
    familiares = FamiliarConsultaSerializer(many=True)
    hcf = serializers.ListField()
