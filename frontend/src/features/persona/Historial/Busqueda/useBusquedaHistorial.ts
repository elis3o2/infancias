import { useEffect, useState } from "react"
import { buscarNinos } from "../api"
import { leerFiltrosHistorial, prepararBusquedaHistorial } from "./filtros"
import type { ResultadosHistorial as Resultados } from "../types"
import { getApiErrorMessage } from "@/common/utils"

export function useBusquedaHistorial(consulta: string) {
  const [datos, setDatos] = useState<Resultados | null>(null)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const pagina = Number(new URLSearchParams(consulta).get('page') ?? 1)
  useEffect(() => {
    const controller = new AbortController()
    async function cargar() {
      setError(''); setDatos(null)
      try {
        if (!Number.isSafeInteger(pagina) || pagina < 1) throw new Error('La página solicitada no es válida.')
        const filtros = prepararBusquedaHistorial(leerFiltrosHistorial(new URLSearchParams(consulta)))
        const resultado = await buscarNinos(filtros, pagina, controller.signal)
        if (!controller.signal.aborted) setDatos(resultado)
      } catch (error) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(error, 'No se pudo realizar la búsqueda.'))
      }
    }
    void cargar()
    return () => controller.abort()
  }, [consulta, pagina, intento])
  return { datos, error, pagina, reintentar: () => setIntento((actual) => actual + 1) }
}
