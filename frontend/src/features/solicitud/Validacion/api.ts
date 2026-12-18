import { http } from "@/common/api"
import type { SolicitudDetalle, SolicitudValidacionInput } from "../types"


export const validarSolicitud = (
  solicitudId: number,
  payload: SolicitudValidacionInput,
): Promise<void> =>
  http.put<void>(`solicitud/solicitud/${solicitudId}/validar/`, payload).then(() => undefined)


export const rechazarSolicitud = (id: number, motivo: string): Promise<SolicitudDetalle> =>
  http
    .put<SolicitudDetalle>(`solicitud/solicitud/${id}/rechazar/`, undefined, {
      params: { motivo: motivo.trim() },
    })
    .then(({ data }) => data)