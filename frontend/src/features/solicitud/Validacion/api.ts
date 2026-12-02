import { http } from "@/common/api"
import type { SolicitudDetalle, SolicitudValidacionInput } from "../types"
import { SOLICITUDES_URL } from "../endpoint"


export const validarSolicitud = (
  solicitudId: number,
  payload: SolicitudValidacionInput,
): Promise<void> =>
  http.put<void>(`${SOLICITUDES_URL}${solicitudId}/validar/`, payload).then(() => undefined)


export const rechazarSolicitud = (id: number, motivo: string): Promise<SolicitudDetalle> =>
  http
    .put<SolicitudDetalle>(`${SOLICITUDES_URL}${id}/rechazar/`, undefined, {
      params: { motivo: motivo.trim() },
    })
    .then(({ data }) => data)