from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Equipo


class LoginSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data.update({
            "user_id": self.user.pk,
            "username": self.user.username,
            "equipo_id": self.user.equipo_id,
            "groups": list(self.user.groups.order_by("name").values("id", "name")),
        })
        return data


class EquipoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipo
        fields = [
            "id",
            "nombre",
        ]
