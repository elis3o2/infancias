from django.db import models


class LimiteRenaper(models.Model):
    """Estado compartido de la cuota; no almacena datos de las personas consultadas."""

    consultas = models.JSONField(default=list)
    bloqueado_hasta = models.FloatField(default=0)
    reservado_hasta = models.FloatField(default=0)
    revision = models.PositiveBigIntegerField(default=0)

    class Meta:
        db_table = "limite_renaper"
