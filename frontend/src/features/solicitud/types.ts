import type { Equipo } from "./Equipo"
import type { DomicilioInput } from "@/features/domicilio/Domicilio/types"
import type { Institucion, InstitucionInput } from "@/features/domicilio/Institucion/types"
import type { AdolescenteCrud, AdolescenteInput, RelacionAdolescenteInput } from "@/features/persona/Adolescente/types"
import type { Familiar } from "@/features/persona/Familiar/types"
import type { Persona } from "@/features/persona/Persona/types"
import type { DatosSaludPersona } from "@/features/persona/Salud/types"
import type { Vinculo } from "@/features/persona/Vinculo/types"
import type { ArchivoSimple } from "./Archivo/types"
import type { SolicitudComentario } from "./Comentarios/types"
import type { MotivoSolicitud } from "./Motivo/types"

export type AdolescenteSolicitudInput = AdolescenteInput

export type InstitucionSolicitudInput =
  | { id_institucion: number; institucion?: never }
  | { institucion: Exclude<InstitucionInput, { id_institucion: number }>; id_institucion?: never }

export type PersonaValidacionInput = DatosSaludPersona & {
  nombre: string
  apellido: string
  dni: string
  sexo: "M" | "F" | "X"
  fecha_nacimiento: string
}

export type LegajoValidacionInput = {
  id?: number
  id_insert?: number | null
  carpeta_id?: number | null
}

export type FamiliarValidacionInput = {
  id?: number
  persona: PersonaValidacionInput
  id_vinculo: number
  telefono?: string | null
  domicilio?: DomicilioInput | null
}

export type AdolescenteValidacionInput = {
  id: number
  persona: PersonaValidacionInput
  familiares: FamiliarValidacionInput[]
  legajo?: LegajoValidacionInput | null
}

export type SolicitudValidacionInput = {
  descripcion_extra: string
  adolescentes: AdolescenteValidacionInput[]
}

export type FamiliarAdmisionInput = Omit<FamiliarValidacionInput, "id"> & {
  id_adolescente: number
}

export type AdolescenteAdmisionInput = FamiliarAdmisionInput & {
  domicilio: DomicilioInput
  legajo?: LegajoValidacionInput | null
}

export type SolicitudCreate = {
  adolescentes: AdolescenteInput[]
  relaciones_adolescentes: RelacionAdolescenteInput[]
  id_motivo: number
  correo: string
  telefono: string
  descripcion: string
  archivos: File[]
} & InstitucionSolicitudInput

export type { RelacionAdolescenteInput } from "@/features/persona/Adolescente/types"
export type { ReferenciaInstitucionInput } from "@/features/domicilio/Institucion/types"

/**
 * Shared detail returned by the API for pending, validated and rejected
 * requests. Keeping the person fields available in every state lets the
 * detail screens use one predictable shape instead of the former mix of
 * `adolescente` and `adolescentes`.
 */
export type AdolescenteSolicitud = AdolescenteCrud & {
  persona: Persona | null
  relaciones: { id: number; vinculo: Vinculo; persona: Persona }[]
  familiares: Familiar[]
  referencias_instituciones: Institucion[]
}

export type RelacionAdolescente = {
  id: number
  adolescente1: number
  adolescente2: number
  vinculo: Vinculo
}

type SolicitudDetalleBase = {
  id: number
  institucion: Institucion | null
  adolescentes: AdolescenteSolicitud[]
  relaciones_adolescentes: RelacionAdolescente[]
  familiares: Familiar[]
  /** Personas confirmadas como familiares o referentes, una sola vez por solicitud. */
  familiares_validados: Persona[]
  /** Compatibilidad de lectura con respuestas históricas; las referencias actuales son de adolescentes. */
  referencias_instituciones?: Institucion[]
  motivo: MotivoSolicitud
  descripcion: string
  archivos: ArchivoSimple[]
  fecha_hora_creacion: string
  fecha_hora_entrada: string | null
  fecha_hora_admision: string | null
  equipo: Equipo | null
  telefono: string
  correo: string
}

export type SolicitudCrud = SolicitudDetalleBase & {
  comentarios?: SolicitudComentario[]
  validado: false
  rechazado: false
  descripcion_extra?: string | null
  motivo_rechazo?: null
}


export type Solicitud = SolicitudDetalleBase & {
  validado: true
  rechazado: false
  descripcion_extra: string | null
  motivo_rechazo?: null
  comentarios: SolicitudComentario[]
}

export type SolicitudRechazada = SolicitudDetalleBase & {
  validado: false
  rechazado: true
  descripcion_extra?: string | null
  motivo_rechazo: string
  comentarios: SolicitudComentario[]
}

export type SolicitudDetalle =
  | SolicitudCrud
  | Solicitud
  | SolicitudRechazada

export type LegajoSolicitud = {
  id_adolescente: number
  nombre: string
  legajo: number | null
  carpeta: number | null
}

export type SolicitudSimple = {
  id: number
  titulo: string
  legajos: LegajoSolicitud[]
  motivo: MotivoSolicitud
  fecha_hora_creacion: string
  fecha_hora_modificacion?: string | null
  validado: boolean
  rechazado: boolean
  equipo?: Equipo | null
}

export type { Archivo, ArchivoSimple, ArchivoPendiente } from "./Archivo/types"
export type { SolicitudComentario } from "./Comentarios/types"
export type { MotivoSolicitud } from "./Motivo/types"
