import type { Persona, PersonaCreate } from "../Persona"
import type { Domicilio, DomicilioFormData, DomicilioInput, Institucion, ReferenciaInstitucionInput } from "@/features/domicilio"
import type { Familiar, FamiliarInput } from "../Familiar"


export type Adolescente = {
    id: number,
    persona: Persona
    domicilio: Domicilio,
    fecha_nacimiento: string
    escolarizado: boolean | null
    hermanos_validados: Persona[]
    familiares: Familiar[]
    familiares_validados: Persona[]
    referencias_instituciones: Institucion[]
}

export type AdolescenteCrud = {
    id: number,
    dni: string,
    sexo: "M" | "F" | "X",
    nombre: string,
    apellido: string,
    domicilio: Domicilio,
    fecha_nacimiento: string
    escolarizado: boolean | null
}

export type AdolescenteCreate = {
    dni: string,
    sexo: "M" | "F" | "X" | "",
    nombre: string,
    apellido: string,
    domicilio: DomicilioFormData | null,
    fecha_nacimiento: string
    escolarizado: boolean | null
}

export type AdolescenteInput = {
    dni: string,
    sexo: "M" | "F" | "X",
    nombre: string,
    apellido: string,
    domicilio: DomicilioInput,
    fecha_nacimiento: string
    escolarizado: boolean | null
    id_temp: string
    familiares: FamiliarInput[]
    referencias_instituciones_data: ReferenciaInstitucionInput[]
}

export type AdolescenteValidado = {
    id: number,
    dni: string,
    sexo: "M" | "F" | "X",
    nombre: string,
    apellido: string,
    fecha_nacimiento: string
}

export const AdolescenteInicial : AdolescenteCreate = {
    dni: "",
    sexo: "",
    nombre: "",
    apellido: "",
    domicilio: null,
    fecha_nacimiento: "",
    escolarizado: null,
}

export type AdolescenteWriteInput = {
    adolescente_validado: PersonaCreate
    hermanos_validados: PersonaCreate[]
    familiares_validados: PersonaCreate[]
}

export type RelacionAdolescenteInput = {
  id_temp1: string
  id_temp2: string
  id_vinculo: number
}