import { http } from "@/common/api"
import type { FiltrosHistorial, HistorialNino, ResultadosHistorial } from "./types"

export const buscarNinos = (filtros: Partial<FiltrosHistorial>, page: number, signal?: AbortSignal): Promise<ResultadosHistorial> =>
  http.get<ResultadosHistorial>('persona/historial/', { params: { ...filtros, page }, signal }).then(({ data }) => data)

export const getHistorialNino = (id: number, signal?: AbortSignal): Promise<HistorialNino> =>
  http.get<HistorialNino>(`persona/historial/${id}/`, { signal }).then(({ data }) => data)
