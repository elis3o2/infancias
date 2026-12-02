import { http } from "@/common/api"
import type { Equipo } from "./types"


export const getEquipos = (): Promise<Equipo[]> =>
  http.get<Equipo[]>("equipos/").then(({ data }) => data)