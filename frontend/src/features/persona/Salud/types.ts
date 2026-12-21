export const indicadoresSalud = [
  ["discapacidades", "Discapacidades"],
  ["consumos_problematicos", "Consumos problemáticos"],
  ["intentos_de_suicidio", "Intentos de suicidio"],
  ["problemas_socioambientales", "Problemas socioambientales"],
  ["violencias", "Violencias"],
] as const

export type IndicadorSalud = typeof indicadoresSalud[number][0]

export type DatosSaludPersona = Readonly<{
  hc?: number | null
  hcf?: number | null
} & Partial<Record<IndicadorSalud, boolean>>>

export type SaludConsulta = Readonly<{
  hc?: number | string | null
  hcf?: number | string | null
} & Partial<Record<IndicadorSalud, boolean | 0 | 1>>>

export type HCFResultado = {
    idPersona: number
    DNI: string
    numeroHCI: number
    numeroHCF?: number
    apellido: string
    nombre: string
    sexo: "M" | "F" | "X"
    fechaNacimiento: string
    flag_discapacidades: 0 | 1
    flag_consumos_problematicos: 0 | 1
    flag_intentos_de_suicidio: 0 | 1
    flag_problemas_socioambientales: 0 | 1
    flag_violencias: 0 | 1
}


export type HCFResponse = { hcf: number; resultados: HCFResultado[] }

/** Miembro adicional obtenido en la segunda etapa de consulta. */
export type PersonaHistoriaFamiliar = HCFResultado & { hcf: number | null }

/** Único dato de la persona necesario para consultar su historia familiar. */
export type ReferenciaHistoriaFamiliar = Readonly<{ hcf?: number | string | null }>

export type ConsultaHistoria = { datos: HCFResponse | null } | { error: true }
export type HistoriasConsultadas = ReadonlyMap<number, ConsultaHistoria>

export type DatosSaludProps = { persona: SaludConsulta }
export type EstadoHistoriasClinicasProps = { cargando: boolean; error: boolean; reintentar: () => void }
export type PersonaConSalud = SaludConsulta & { dni: string | number; sexo: string }
