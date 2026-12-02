import { http } from "@/common/api"
import type { SolicitudSimple } from "../types"
import { SOLICITUDES_URL } from "../endpoint"


export const getSolicitudes = (): Promise<SolicitudSimple[]> =>
  http.get<SolicitudSimple[]>(SOLICITUDES_URL).then(({ data }) => data)


export const getSolicitudSimple = getSolicitudes