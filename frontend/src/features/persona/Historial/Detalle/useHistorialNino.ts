import { useEffect, useState } from "react"
import { getHistorialNino } from "../api"
import type { HistorialNino } from "../types"
import { getApiErrorMessage } from "@/common/utils"

export function useHistorialNino(id: number) {
  const [historial, setHistorial] = useState<HistorialNino | null>(null)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function cargar() {
      setError(''); setHistorial(null)
      try {
        const datos = await getHistorialNino(id, controller.signal)
        if (!controller.signal.aborted) setHistorial(datos)
      } catch (error) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(error, 'No se pudo cargar el historial.'))
      }
    }
    void cargar()
    return () => controller.abort()
  }, [id, intento])
  return { historial, error, reintentar: () => setIntento((actual) => actual + 1) }
}
