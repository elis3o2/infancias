import { useEffect, useState } from "react"
import { getSolicitudSimple } from "./api"
import type { SolicitudSimple } from "../types"

export function useListadoSolicitudes() {
  const [solicitudes, setSolicitudes] = useState<SolicitudSimple[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activa = true

    const cargarSolicitudes = async () => {
      setLoading(true)
      setError(false)

      try {
        const data = await getSolicitudSimple()
        if (activa) setSolicitudes(data)
      } catch {
        if (activa) setError(true)
      } finally {
        if (activa) setLoading(false)
      }
    }

    void cargarSolicitudes()
    return () => {
      activa = false
    }
  }, [intento])

  return { solicitudes, loading, error, setIntento }
}
