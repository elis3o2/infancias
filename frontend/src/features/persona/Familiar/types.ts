import type { Domicilio, DomicilioFormData, DomicilioInput } from "@/features/domicilio"
import type { Vinculo } from "../Vinculo"
import type { Persona } from "../Persona"

export type Familiar = {
    id: number
    adolescente?: number | null
    nombre: string
    apellido: string
    sexo: "M" | "F" | "X" | null
    vinculo: Vinculo | null
    telefono: string | null 
    dni: string | null 
    domicilio: Domicilio | null
    persona?: Persona | null
}

export type FamiliarCreate = {
    nombre: string
    apellido: string
    sexo: "M" | "F" | "X" | ""
    vinculo: Vinculo | null
    telefono: string | null 
    dni: string
    domicilio: DomicilioFormData | null
}


export type FamiliarInput = {
    nombre: string
    apellido: string
    sexo: "M" | "F" | "X" | null
    id_vinculo: number
    telefono: string | null 
    dni: string
    domicilio: DomicilioInput | null
}