import type { SaludConsulta } from "../Salud"
import type { PersonaHistoriaFamiliar } from "../Salud"


export type Ciudadano = SaludConsulta & {
    nombre: string
    apellido: string
    departamento?: string
    localidad?: string
    domicilio?: string
    fechaNacimiento: string
    fallecido?: string
    sexo: "M" | "F" | "X"
    nroDocumento: string | number
}


export type PersonaResp = SaludConsulta & {
    nombre: string
    apellido: string
    sexo: "M" | "F" | "X"
    fecha_nacimiento: string
    dni: string
    legajo: number | null
    carpeta: number | null
}


export type RelacionResp = {
    vinculo: string
    persona: {
        nombre: string
        apellido: string
        dni: string
        sexo: "M" | "F" | "X"
    }
}


export type SolicitudResp = {
    id: number
    fecha_creacion: string
    equipo: string
    motivo: string
}


export type AdolescenteResp = {
    id: number
    solicitudes: SolicitudResp[]
    persona: PersonaResp | null
    ciudadano: Ciudadano | null
    relaciones: RelacionResp[]
}


export type FamiliarResp = {
    id: number
    persona: PersonaResp | null
    ciudadano: Ciudadano | null
    /** Present when the lookup service can resolve related people for a relative. */
    relaciones?: RelacionResp[]
    /** Present when the lookup service can resolve prior requests for a relative. */
    solicitudes?: SolicitudResp[]
}


export type RespCiudadano = {
    adolescentes: AdolescenteResp[]
    familiares: FamiliarResp[]
    hcf: PersonaHistoriaFamiliar[]
}