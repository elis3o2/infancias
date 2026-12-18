"""Lectura de personas, vínculos, salud y numeración de legajos."""

from typing import Any

from django.db.models import Q
from rest_framework import serializers

from src.apps.domicilio.serializers import DomicilioSerializer, InstitucionSerializer
from src.apps.solicitud.models import Solicitud

from ..models import (
    Adolescente,
    Carpeta,
    Familiar,
    Legajo,
    Persona,
    Relacion,
    RelacionAdolescente,
    Vinculo,
)

VINCULOS_FAMILIARES = Vinculo.objects.filter(adolescente=False)
VINCULOS_ENTRE_ADOLESCENTES = Vinculo.objects.filter(adolescente=True)


class CarpetaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Carpeta
        fields = ("id", "id_insert")


class LegajoSerializer(serializers.ModelSerializer):
    carpeta = CarpetaSerializer(read_only=True)

    class Meta:
        model = Legajo
        fields = ("id", "id_insert", "carpeta")


class PersonaSerializer(serializers.ModelSerializer):
    legajo = LegajoSerializer(read_only=True)
    domicilio = serializers.SerializerMethodField()
    telefono = serializers.SerializerMethodField()

    class Meta:
        model = Persona
        fields = "__all__"

    def get_domicilio(self, obj: Persona) -> dict[str, Any] | None:
        registro = (
            obj.domicilios.select_related("domicilio").order_by("-fecha_carga").first()
        )
        return DomicilioSerializer(registro.domicilio).data if registro else None

    def get_telefono(self, obj: Persona) -> str | None:
        registro = obj.telefonos.order_by("-fecha_carga").first()
        return registro.telefono if registro else None


class VinculoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vinculo
        fields = ["id", "nombre"]


class FamiliarSerializer(serializers.ModelSerializer):
    id_vinculo = serializers.PrimaryKeyRelatedField(
        queryset=VINCULOS_FAMILIARES,
        source="vinculo",
        write_only=True,
        required=False,
    )
    vinculo = VinculoSerializer(read_only=True)
    persona = PersonaSerializer(read_only=True)
    domicilio = DomicilioSerializer(required=False, allow_null=True)

    class Meta:
        model = Familiar
        exclude: list[str] | None = ["solicitud"]
        read_only_fields = ["adolescente"]

    def validate(self, attrs: dict[str, Any]) -> dict[str, Any]:
        for field in ("nombre", "apellido"):
            if field in attrs:
                attrs[field] = attrs[field].strip()

        for field in ("dni", "sexo", "telefono"):
            value = attrs.get(field)
            if isinstance(value, str):
                attrs[field] = value.strip() or None

        sexo = attrs.get("sexo")
        if sexo is not None:
            sexo = sexo.upper()
            if sexo not in {"M", "F", "X"}:
                raise serializers.ValidationError(
                    {"sexo": "El sexo debe ser M, F o X."}
                )
            attrs["sexo"] = sexo

        return attrs


class RelacionAdolescenteSerializer(serializers.ModelSerializer):
    vinculo = VinculoSerializer(read_only=True)

    class Meta:
        model = RelacionAdolescente
        fields = ["id", "adolescente1", "adolescente2", "vinculo"]


class AdolescenteReadSerializer(serializers.ModelSerializer):
    domicilio = DomicilioSerializer(read_only=True)
    persona = PersonaSerializer(read_only=True)
    relaciones = serializers.SerializerMethodField()
    familiares = FamiliarSerializer(many=True, read_only=True)
    referencias_instituciones = serializers.SerializerMethodField()

    class Meta:
        model = Adolescente
        fields = [
            "id",
            "dni",
            "sexo",
            "nombre",
            "apellido",
            "domicilio",
            "fecha_nacimiento",
            "escolarizado",
            "persona",
            "relaciones",
            "familiares",
            "referencias_instituciones",
        ]

    def get_referencias_instituciones(self, obj: Adolescente) -> list[dict[str, Any]]:
        referencias = obj.referencias_instituciones.select_related("institucion")
        return InstitucionSerializer(
            [referencia.institucion for referencia in referencias],
            many=True,
        ).data

    def get_relaciones(self, obj: Adolescente) -> list[dict[str, Any]]:
        if obj.persona_id is None:
            return []

        relaciones = (
            Relacion.objects.filter(Q(persona_1=obj.persona) | Q(persona_2=obj.persona))
            .select_related("persona_1", "persona_2", "vinculo")
            .order_by("id")
        )

        resultado = []
        for relacion in relaciones:
            relacionada = (
                relacion.persona_2
                if relacion.persona_1_id == obj.persona_id
                else relacion.persona_1
            )
            resultado.append(
                {
                    "id": relacion.id,
                    "vinculo": VinculoSerializer(relacion.vinculo).data,
                    "persona": PersonaSerializer(relacionada).data,
                }
            )
        return resultado


class SaludDatosSerializer(serializers.Serializer):
    hc = serializers.IntegerField(required=False, allow_null=True)
    hcf = serializers.IntegerField(required=False, allow_null=True)
    discapacidades = serializers.BooleanField(required=False)
    consumos_problematicos = serializers.BooleanField(required=False)
    intentos_de_suicidio = serializers.BooleanField(required=False)
    problemas_socioambientales = serializers.BooleanField(required=False)
    violencias = serializers.BooleanField(required=False)


class PersonaConsultaSerializer(serializers.ModelSerializer):
    legajo = serializers.IntegerField(source="legajo.numero", allow_null=True)
    carpeta = serializers.IntegerField(source="legajo.carpeta.numero", allow_null=True)

    class Meta:
        model = Persona
        fields = [
            "nombre",
            "apellido",
            "sexo",
            "fecha_nacimiento",
            "dni",
            "legajo",
            "carpeta",
            "hc",
            "hcf",
            "discapacidades",
            "consumos_problematicos",
            "intentos_de_suicidio",
            "problemas_socioambientales",
            "violencias",
        ]


class SolicitudAntecedenteSerializer(serializers.ModelSerializer):
    fecha_creacion = serializers.DateTimeField(
        source="fecha_hora_creacion", format=None
    )
    equipo = serializers.CharField(source="equipo.nombre", allow_null=True)
    motivo = serializers.CharField(source="motivo.nombre", allow_null=True)

    class Meta:
        model = Solicitud
        fields = ["id", "fecha_creacion", "equipo", "motivo"]
