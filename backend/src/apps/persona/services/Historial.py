from __future__ import annotations

from typing import TYPE_CHECKING, cast

from django.db.models import (
    F,
    IntegerField,
    Max,
    OuterRef,
    Prefetch,
    QuerySet,
    Subquery,
)
from django.db.models.functions import Coalesce

from src.apps.solicitud.models import Solicitud, SolicitudComentario

from ..models import Adolescente, Legajo, Persona
from ..types import FiltrosHistorial, NinoHistorial

if TYPE_CHECKING:
    from ..types import AdolescenteHistorial


def registros_identificados() -> QuerySet[Adolescente]:
    return (
        Adolescente.objects.annotate(
            dni_identidad=Coalesce("persona__dni", "dni"),
            sexo_identidad=Coalesce("persona__sexo", "sexo"),
        )
        .exclude(dni_identidad="")
        .exclude(sexo_identidad="")
    )


def seleccionar_ultimos_registros(
    registros: QuerySet[Adolescente],
) -> QuerySet[Adolescente]:
    ultimos = (
        registros.order_by()
        .values("dni_identidad", "sexo_identidad")
        .annotate(ultimo=Max("id"))
        .values("ultimo")
    )

    return registros.filter(pk__in=Subquery(ultimos))


def resolver_datos_personales(
    registros: QuerySet[Adolescente],
) -> QuerySet[Adolescente]:
    personas = Persona.objects.filter(
        dni=OuterRef("dni_identidad"),
        sexo=OuterRef("sexo_identidad"),
    ).order_by("id")

    return registros.annotate(
        persona_actual_id=Coalesce(
            "persona_id",
            Subquery(personas.values("id")[:1]),
            output_field=IntegerField(),
        ),
        nombre_actual=Coalesce(
            "persona__nombre",
            Subquery(personas.values("nombre")[:1]),
            "nombre",
        ),
        apellido_actual=Coalesce(
            "persona__apellido",
            Subquery(personas.values("apellido")[:1]),
            "apellido",
        ),
        nacimiento_actual=Coalesce(
            "persona__fecha_nacimiento",
            Subquery(personas.values("fecha_nacimiento")[:1]),
            "fecha_nacimiento",
        ),
        legajo_actual_id=Coalesce(
            "persona__legajo_id",
            Subquery(personas.values("legajo_id")[:1]),
            output_field=IntegerField(),
        ),
    )


def resolver_legajo_y_carpeta(
    registros: QuerySet[Adolescente],
) -> QuerySet[Adolescente]:
    legajos = Legajo.objects.filter(pk=OuterRef("legajo_actual_id")).annotate(
        legajo_numero=Coalesce("id_insert", "id", output_field=IntegerField()),
        carpeta_numero=Coalesce(
            "carpeta__id_insert",
            "carpeta_id",
            output_field=IntegerField(),
        ),
    )

    return registros.annotate(
        numero_legajo=Subquery(legajos.values("legajo_numero")[:1]),
        numero_carpeta=Subquery(legajos.values("carpeta_numero")[:1]),
    )


def ninos_historial() -> QuerySet[AdolescenteHistorial]:
    registros = registros_identificados()
    registros = seleccionar_ultimos_registros(registros)
    registros = resolver_datos_personales(registros)
    registros = resolver_legajo_y_carpeta(registros)

    return cast("QuerySet[AdolescenteHistorial]", registros)


def buscar_ninos(filtros: FiltrosHistorial) -> QuerySet[AdolescenteHistorial]:
    consulta = ninos_historial()

    if filtros.get("nombre"):
        consulta = consulta.filter(nombre_actual__icontains=filtros["nombre"])

    if filtros.get("apellido"):
        consulta = consulta.filter(apellido_actual__icontains=filtros["apellido"])

    if filtros.get("dni"):
        consulta = consulta.filter(dni_identidad=filtros["dni"])

    if filtros.get("legajo"):
        consulta = consulta.filter(numero_legajo=filtros["legajo"])

    return consulta.order_by(
        "apellido_actual",
        "nombre_actual",
        "dni_identidad",
        "sexo_identidad",
        "id",
    )


def datos_nino(adolescente: AdolescenteHistorial) -> NinoHistorial:
    return {
        "id": adolescente.pk,
        "nombre": adolescente.nombre_actual,
        "apellido": adolescente.apellido_actual,
        "dni": adolescente.dni_identidad,
        "sexo": adolescente.sexo_identidad,
        "fecha_nacimiento": adolescente.nacimiento_actual,
        "legajo": adolescente.numero_legajo,
        "carpeta": adolescente.numero_carpeta,
        "validado": adolescente.persona_actual_id is not None,
    }


def solicitudes_del_nino(adolescente: AdolescenteHistorial) -> QuerySet[Solicitud]:
    ids = (
        registros_identificados()
        .filter(
            dni_identidad=adolescente.dni_identidad,
            sexo_identidad=adolescente.sexo_identidad,
        )
        .values("solicitud_id")
    )

    return (
        Solicitud.objects.filter(pk__in=Subquery(ids))
        .select_related("equipo", "motivo")
        .prefetch_related(
            Prefetch(
                "comentarios",
                queryset=SolicitudComentario.objects.select_related("usuario").order_by(
                    "-fecha_hora_creacion",
                    "-id",
                ),
            ),
        )
        .order_by(F("fecha_hora_creacion").desc(), "-id")
    )
