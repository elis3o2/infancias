import { useEffect, useMemo, useRef, useState } from "react"
import { aplicarSalud, consultarHistoriasPorEtapas, historiaResuelta, historiasFamiliares, seleccionarHistorias } from "./utils"
import type { HistoriasConsultadas, PersonaConSalud, ReferenciaHistoriaFamiliar } from "./types"

/** Caché efímera de esta pantalla, cancelable y con reintento solo de HCF fallidas. */
export function useHistoriasClinicas(personas: readonly (ReferenciaHistoriaFamiliar | null | undefined)[], habilitada = true) {
  const [cacheConsultas, setConsultas] = useState<HistoriasConsultadas>(new Map())
  const cache = useRef(cacheConsultas)
  const control = useRef<AbortController | null>(null)
  const [revision, setRevision] = useState(0)
  const clave = historiasFamiliares(personas).sort((a, b) => a - b).join(",")

  useEffect(() => {
    if (!habilitada || !clave) return
    const actual = new AbortController()
    control.current = actual
    void consultarHistoriasPorEtapas(clave.split(",").map(Number), cache.current, (datos) => {
      cache.current = datos
      setConsultas(datos)
    }, actual.signal).catch(() => { /* Al salir o cambiar de búsqueda se cancela. */ })
    return () => actual.abort()
  }, [clave, habilitada, revision])

  const hcfs = useMemo(() => clave ? clave.split(",").map(Number) : [], [clave])
  const consultas = useMemo(() => seleccionarHistorias(hcfs, cacheConsultas), [hcfs, cacheConsultas])
  const pendientes = hcfs.filter((hcf) => !historiaResuelta(hcf, consultas))
  const cargando = habilitada && pendientes.some((hcf) => !consultas.has(hcf))
  const error = habilitada && pendientes.some((hcf) => consultas.has(hcf))

  function reiniciar(soloErrores = false) {
    control.current?.abort()
    cache.current = soloErrores
      ? new Map([...cache.current].filter(([, item]) => "datos" in item)) : new Map()
    setConsultas(cache.current)
    setRevision((valor) => valor + 1)
  }
  return { consultas, cargando, error, reiniciar, reintentar: () => reiniciar(true) }
}

/** Coordina la consulta externa y su aplicación a una persona sin depender de sus formularios. */
export function useSaludPersona<T extends PersonaConSalud>(persona: T | null) {
  const historias = useHistoriasClinicas([persona])
  const consultada = useMemo(() => persona
    ? aplicarSalud(persona, persona.dni, persona.sexo, historias.consultas) : null,
  [persona, historias.consultas])
  return { ...historias, persona: consultada }
}
