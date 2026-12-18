import { http } from "@/common/api"
import type { HCFResponse } from "./types"


export const getHistoriaClinica = (hcf: number, signal?: AbortSignal): Promise<HCFResponse | null> =>
  http.get<HCFResponse | null>("externa/historia-clinica/", { params: { hcf }, signal })
    .then((response) => response.data || null)
