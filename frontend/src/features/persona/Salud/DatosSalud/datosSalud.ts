export const indicadoresSalud = [
  ["discapacidades", "Discapacidades"],
  ["consumos_problematicos", "Consumos problemáticos"],
  ["intentos_de_suicidio", "Intentos de suicidio"],
  ["problemas_socioambientales", "Problemas socioambientales"],
  ["violencias", "Violencias"],
] as const

type IndicadorSalud = typeof indicadoresSalud[number][0]

export type DatosSaludPersona = Readonly<{
  hc?: number | null
  hcf?: number | null
} & Partial<Record<IndicadorSalud, boolean>>>

export type SaludConsulta = Readonly<{
  hc?: number | string | null
  hcf?: number | string | null
} & Partial<Record<IndicadorSalud, boolean | 0 | 1>>>

export function numeroHC(valor: SaludConsulta["hc"]): number | null {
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
