import { http } from "@/common/api"
import type { MotivoSolicitud } from "../types"


export const getMotivos = (): Promise<MotivoSolicitud[]> =>
  http.get<MotivoSolicitud[]>("solicitud/motivo/").then(({ data }) => data)