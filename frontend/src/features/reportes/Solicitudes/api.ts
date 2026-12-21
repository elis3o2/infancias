import { http } from "@/common/api"
import type { EquipoReporte, ReporteSolicitudes } from "./types"

export const getReporteEquipoUrl = (equipoId: EquipoReporte["id"]): string =>
  `/reportes?periodo=todo&equipo=${equipoId}`

export const getReporteSolicitudes = (params: URLSearchParams, signal?: AbortSignal): Promise<ReporteSolicitudes> =>
  http.get<ReporteSolicitudes>('solicitud/reportes/', { params, signal }).then(({ data }) => data)

