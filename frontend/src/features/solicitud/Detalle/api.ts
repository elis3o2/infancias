import { http } from "@/common/api"
import type { SolicitudDetalle } from "../types"
import { SOLICITUDES_URL } from "../endpoint"


export const getSolicitudById = (id: number): Promise<SolicitudDetalle> =>
  http.get<SolicitudDetalle>(`${SOLICITUDES_URL}${id}/`).then(({ data }) => data)