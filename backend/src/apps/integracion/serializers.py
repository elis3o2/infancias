from rest_framework import serializers

from src.apps.persona.models import Persona
from src.apps.solicitud.models import Solicitud, SolicitudComentario
from .tokens import crear_token_archivo


class ConsultaIntegracionSerializer(serializers.Serializer):
    documento = serializers.RegexField(r"\A[0-9]{1,10}\Z", max_length=10)
    sexo = serializers.CharField(max_length=1)

    def validate_sexo(self, value):
        value = value.upper()
        if value not in {"M", "F", "X"}:
            raise serializers.ValidationError("El sexo debe ser M, F o X.")
        return value


class PersonaBasicaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Persona
        fields = ["nombre", "apellido", "dni", "sexo","fecha_nacimiento"]


class CatalogoSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nombre = serializers.CharField()


class ComentarioIntegracionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SolicitudComentario
        fields = ["comentario"]


class ArchivoIntegracionSerializer(serializers.Serializer):
    nombre = serializers.CharField()
    tipo = serializers.SerializerMethodField()
    tamaño = serializers.IntegerField(source="tamano")
    code = serializers.IntegerField(source="pk")
    token = serializers.SerializerMethodField()

    def get_tipo(self, obj):
        return obj.tipo_mime or "application/octet-stream"

    def get_token(self, obj):
        return crear_token_archivo(obj)


class SolicitudIntegracionSerializer(serializers.ModelSerializer):
    fecha_ingreso = serializers.DateTimeField(source="fecha_hora_entrada", allow_null=True)
    motivo = serializers.CharField(source="motivo.nombre")
    comentarios = ComentarioIntegracionSerializer(many=True)
    equipo = CatalogoSerializer()
    archivos = ArchivoIntegracionSerializer(many=True)

    class Meta:
        model = Solicitud
        fields = ("fecha_ingreso", "motivo", "descripcion", "comentarios", "equipo", "archivos")
