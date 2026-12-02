import { useEffect, useState } from "react"
import { getSolicitudById } from "./api"
import type { SolicitudDetalle } from "../types"
import { getSolicitudErrorMessage } from "../utils"

export function useSolicitudDetalle(id: number) {
  const [solicitud, setSolicitud] = useState<SolicitudDetalle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let activa = true

    const cargarSolicitud = async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await getSolicitudById(id)
        if (activa) setSolicitud(data)
      } catch (error) {
        if (activa) {
          setError(getSolicitudErrorMessage(error, "No se pudo cargar la solicitud."))
        }
      } finally {
        if (activa) setLoading(false)
      }
    }

    void cargarSolicitud()
    return () => {
      activa = false
    }
  }, [id])

  return { solicitud, setSolicitud, loading, error }
}
