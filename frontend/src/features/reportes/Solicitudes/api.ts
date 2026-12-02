import { http } from "@/common/api"
import type { ReporteSolicitudes } from "./types"

export const getReporteSolicitudes = (params: URLSearchParams, signal?: AbortSignal): Promise<ReporteSolicitudes> =>
  http.get<ReporteSolicitudes>('solicitud/reportes/', { params, signal }).then(({ data }) => data)
