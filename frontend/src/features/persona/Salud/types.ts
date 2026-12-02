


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