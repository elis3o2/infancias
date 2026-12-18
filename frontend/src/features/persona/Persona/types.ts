import type { Domicilio, DomicilioFormData } from "@/features/domicilio"
import type { Vinculo } from "../Vinculo"
import type { DatosSaludPersona } from "../Salud"

export type Persona = DatosSaludPersona & {
    id: number
    nombre: string,
    apellido: string,
    dni: string
    fecha_nacimiento: string
    sexo: "M" | "F" | "X"
    hcf: number | null
    telefono?: string | null
    domicilio?: Domicilio | null
    vinculo?: Vinculo | null
    legajo: LegajoDetalle | null
}

export type PersonaInput = {
    nombre: string,
    apellido: string,
    dni: string
    fecha_nacimiento: string
    sexo: "M" | "F" | "X"
    telefono: string | null 
    domicilio: DomicilioFormData | null
    id_vinculo: number | null 
    legajo: LegajoInsert
}


export type PersonaCreate = DatosSaludPersona & {
    nombre: string,
    apellido: string,
    dni: string
    fecha_nacimiento: string
    sexo: "M" | "F" | "X" 
    telefono: string | null 
    domicilio: DomicilioFormData | null
    vinculo: Vinculo | null
    legajo: LegajoInsert | null
    id_familiar?: number
    id_hermano?: number
    id_vinculo?: number
}



export type LegajoInsert = {
    id_insert: number | null
    carpeta_id: number | null
}

/** Forma de legajo que devuelve la API al consultar una Persona ya registrada. */
export type LegajoDetalle = {
    id: number
    id_insert: number | null
    carpeta: {
        id: number
        id_insert: number | null
    } | null
}