import { getHistoriaClinica } from "./api"
import { indicadoresSalud } from "./types"
import type { ConsultaHistoria, DatosSaludPersona, HistoriasConsultadas, IndicadorSalud, PersonaHistoriaFamiliar, ReferenciaHistoriaFamiliar, SaludConsulta } from "./types"

/** Normalización de identificadores HC/HCF. */
export function numeroHC(valor: number | string | null | undefined): number | null {
  if (typeof valor !== "number" && typeof valor !== "string") return null
  const numero = Number(valor)
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null
}

export function obtenerDatosSalud(origen: SaludConsulta): DatosSaludPersona {
  const indicadores: Partial<Record<IndicadorSalud, boolean>> = {}
  for (const [campo] of indicadoresSalud) {
    const valor = origen[campo]
    if (typeof valor === "boolean" || valor === 0 || valor === 1) indicadores[campo] = Boolean(valor)
  }
  return { hc: numeroHC(origen.hc), hcf: numeroHC(origen.hcf), ...indicadores }
}

/** El caché puede contener consultas previas; solo se exponen las HCF actuales. */
export function seleccionarHistorias(hcfs: readonly number[], consultas: HistoriasConsultadas): HistoriasConsultadas {
  const actuales = new Map<number, ConsultaHistoria>()
  for (const hcf of hcfs) {
    const consulta = consultas.get(hcf)
    if (consulta) actuales.set(hcf, consulta)
  }
  return actuales
}

/** Adolescentes y familiares comparten una consulta por número de HCF. */
export function historiasFamiliares(personas: readonly (ReferenciaHistoriaFamiliar | null | undefined)[]): number[] {
  return [...new Set(personas.map((persona) => numeroHC(persona?.hcf))
    .filter((hcf): hcf is number => hcf !== null))]
}

export function historiaResuelta(hcf: number, consultas: HistoriasConsultadas): boolean {
  const consulta = consultas.get(hcf)
  return Boolean(consulta && "datos" in consulta)
}

/** Peticiones secuenciales, sin repetir las HCF ya consultadas en esta pantalla. */
export async function consultarHistoriasPorEtapas(
  hcfs: number[], anteriores: HistoriasConsultadas,
  onResultado: (datos: HistoriasConsultadas) => void, signal: AbortSignal,
  consultar = getHistoriaClinica,
): Promise<HistoriasConsultadas> {
  const acumulado = new Map(anteriores)
  for (const hcf of new Set(hcfs)) {
    signal.throwIfAborted()
    if (acumulado.has(hcf)) continue
    try {
      const datos = await consultar(hcf, signal)
      signal.throwIfAborted()
      acumulado.set(hcf, { datos })
    } catch {
      signal.throwIfAborted()
      acumulado.set(hcf, { error: true })
    }
    onResultado(new Map(acumulado))
  }
  return acumulado
}

export function integrantesHistorias(consultas: HistoriasConsultadas): PersonaHistoriaFamiliar[] {
  const integrantes = new Map<number, PersonaHistoriaFamiliar>()
  for (const consulta of consultas.values()) {
    if (!("datos" in consulta) || !consulta.datos) continue
    for (const persona of consulta.datos.resultados) {
      if (numeroHC(persona.numeroHCI) !== null) {
        integrantes.set(Number(persona.numeroHCI), { ...persona, hcf: numeroHC(consulta.datos.hcf) })
      }
    }
  }
  return [...integrantes.values()]
}

/** Solo cambia salud; conserva identidad, vínculo, domicilio y legajo. */
export function aplicarSalud<T extends SaludConsulta>(
  persona: T, dni: string | number, sexo: string, consultas: HistoriasConsultadas,
): T {
  const integrante = integrantesHistorias(consultas).find((item) =>
    numeroHC(item.numeroHCI) === numeroHC(persona.hc) &&
    String(item.DNI).trim() === String(dni).trim() && item.sexo === sexo,
  )
  if (!integrante) return persona
  return { ...persona, ...obtenerDatosSalud({
    hc: persona.hc, hcf: numeroHC(integrante.hcf) ?? persona.hcf,
    discapacidades: integrante.flag_discapacidades,
    consumos_problematicos: integrante.flag_consumos_problematicos,
    intentos_de_suicidio: integrante.flag_intentos_de_suicidio,
    problemas_socioambientales: integrante.flag_problemas_socioambientales,
    violencias: integrante.flag_violencias,
  }) }
}
