"""Serializers de persona, agrupados según su uso."""

from .consulta import (
    AdolescenteConsultaSerializer,
    ConsultaPersonasResultadoSerializer,
    ConsultaPersonasSerializer,
    FamiliarConsultaSerializer,
    PersonaConsultaInputSerializer,
)
from .crear import (
    AdolescenteCreateSerializer,
    FamiliarCreateSerializer,
    RelacionAdolescenteCreateSerializer,
)
from .historial import (
    BusquedaHistorialSerializer,
    GrupoFamiliarSerializer,
    IntegranteGrupoFamiliarSerializer,
    IntervencionHistorialSerializer,
    NinoHistorialSerializer,
    SolicitudHistorialSerializer,
)
from .validados import (
    VINCULOS_ENTRE_ADOLESCENTES,
    VINCULOS_FAMILIARES,
    AdolescenteReadSerializer,
    CarpetaSerializer,
    FamiliarSerializer,
    LegajoSerializer,
    PersonaConsultaSerializer,
    PersonaSerializer,
    RelacionAdolescenteSerializer,
    SaludDatosSerializer,
    SolicitudAntecedenteSerializer,
    VinculoSerializer,
)
from .validar import (
    AdolescenteValidateSerializer,
    FamiliarValidateSerializer,
    LegajoInputSerializer,
    PersonaRelacionSerializer,
    PersonaValidateSerializer,
)

__all__ = [
    "FamiliarCreateSerializer",
    "RelacionAdolescenteCreateSerializer",
    "AdolescenteCreateSerializer",
    "PersonaConsultaInputSerializer",
    "ConsultaPersonasSerializer",
    "FamiliarConsultaSerializer",
    "AdolescenteConsultaSerializer",
    "ConsultaPersonasResultadoSerializer",
    "VINCULOS_FAMILIARES",
    "VINCULOS_ENTRE_ADOLESCENTES",
    "CarpetaSerializer",
    "LegajoSerializer",
    "PersonaSerializer",
    "VinculoSerializer",
    "FamiliarSerializer",
    "RelacionAdolescenteSerializer",
    "AdolescenteReadSerializer",
    "SaludDatosSerializer",
    "PersonaConsultaSerializer",
    "SolicitudAntecedenteSerializer",
    "LegajoInputSerializer",
    "PersonaValidateSerializer",
    "FamiliarValidateSerializer",
    "PersonaRelacionSerializer",
    "AdolescenteValidateSerializer",
    "BusquedaHistorialSerializer",
    "NinoHistorialSerializer",
    "IntervencionHistorialSerializer",
    "SolicitudHistorialSerializer",
    "IntegranteGrupoFamiliarSerializer",
    "GrupoFamiliarSerializer",
]
