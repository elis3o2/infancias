import { http } from "@/common/api"
import type { SolicitudDetalle } from "../types"


export const getSolicitudById = (id: number): Promise<SolicitudDetalle> =>
  http.get<SolicitudDetalle>(`solicitud/solicitud/${id}/`).then(({ data }) => data)