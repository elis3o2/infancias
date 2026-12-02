import { http } from "@/common/api"
import type { Vinculo } from "../types"


export const getVinculos = (): Promise<Vinculo[]> => {
  return http.get<Vinculo[]>('persona/vinculo/').then(res => res.data)
}


export const getVinculosAdolescentes = (): Promise<Vinculo[]> => {
  return http.get<Vinculo[]>('persona/vinculo/adolescente/').then(res => res.data)
}