"""Consulta HCF por GET con el número familiar y la clave configurada."""
from typing import cast

from decouple import UndefinedValueError, config

from ..clases import (
    HCFResponse, RecursoExternoNoEncontrado,
    ServicioExternoError, ServicioExternoNoConfigurado,
)
from ..utils import TIMEOUT_EXTERNO, _obtener_json

TIMEOUT_HCF = 60


def consultar_hcf(hcf: int | str) -> HCFResponse | None:
    try:
        url = config("API_HCF")
        clave = config("HCF_PPVV_API_KEY")
        if not url.strip() or not clave.strip():
            raise ServicioExternoNoConfigurado("API_HCF y HCF_PPVV_API_KEY no pueden estar vacíos.")

        respuesta = _obtener_json(
            url,
            params={"hcf": hcf},
            headers={"HCF_PPVV_API_KEY": clave},
            timeout=(TIMEOUT_EXTERNO, TIMEOUT_HCF),
        )

        if not isinstance(respuesta["resultados"], list):
            raise ServicioExternoError("API_HCF devolvió una respuesta inesperada.")
        numero = int(str(respuesta["hcf"]))
        if numero <= 0:
            raise ServicioExternoError("API_HCF devolvió un número de historia inválido.")
        return cast(HCFResponse, {**respuesta, "hcf": numero})
    except UndefinedValueError as exc:
        raise ServicioExternoNoConfigurado("Falta configurar API_HCF o HCF_PPVV_API_KEY.") from exc
    except RecursoExternoNoEncontrado:
        return None
    except (KeyError, TypeError, ValueError) as exc:
        raise ServicioExternoError("API_HCF devolvió una respuesta inválida.") from exc
