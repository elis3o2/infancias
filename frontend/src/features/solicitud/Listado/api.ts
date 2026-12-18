import { http } from "@/common/api"
import type { SolicitudSimple } from "../types"

export const getSolicitudes = (): Promise<SolicitudSimple[]> =>
  http.get<SolicitudSimple[]>("solicitud/solicitud/").then(({ data }) => data)


export const getSolicitudSimple = getSolicitudes