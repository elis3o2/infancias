import { useEffect, useState } from "react"
import { getReporteSolicitudes } from "./api"
import type { ReporteSolicitudes } from "./types"
import { leerFiltrosReporte } from "./utils"
import { getApiErrorMessage } from "@/common/utils"

export function useReporteSolicitudes(consulta: string) {
  const [datos, setDatos] = useState<ReporteSolicitudes | null>(null)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function cargar() {
      setError(''); setDatos(null)
      try {
        leerFiltrosReporte(new URLSearchParams(consulta))
        const reporte = await getReporteSolicitudes(new URLSearchParams(consulta), controller.signal)
        if (!controller.signal.aborted) setDatos(reporte)
      } catch (error) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(error, 'No se pudo cargar el reporte.'))
      }
    }
    void cargar()
    return () => controller.abort()
  }, [consulta, intento])
  return { datos, error, setIntento }
}
