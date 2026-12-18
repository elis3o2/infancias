import type { Familiar } from "@/features/persona/Familiar/types"
import type { PersonaCreate } from "@/features/persona/Persona/types"
import type { PersonaHistoriaFamiliar } from "@/features/persona/Salud/types"
import type { AdolescenteResp, FamiliarResp } from "@/features/persona/Consulta/types"
import type { AdolescenteSolicitud } from "../types"

export type AceptarButtonsProps = {
  disabledConfirmar: boolean
  disabledRechazar: boolean
  rechazoObligatorio?: boolean
  onConfirmar: () => Promise<boolean>
  onRechazar: (motivo: string) => Promise<boolean>
}

export type ContactoFamiliarProps = { persona: PersonaCreate; familiar: Familiar | null; onChange: (persona: PersonaCreate) => void }

export type HistoriaClinicaCardProps = { respuestas: PersonaHistoriaFamiliar[]; pendiente?: boolean; altaFamiliar?: AltaFamiliarHistoria }

export type IdentidadConsulta = { id: number; dni: string; sexo: "M" | "F" | "X" }

export type PersonasConsulta = { adolescentes: IdentidadConsulta[]; familiares: IdentidadConsulta[] }

export type EstadoValidacion = "confirmado" | "rechazado" | null

export type FamiliarRevision = {
  original: Familiar | null
  estado: EstadoValidacion
  persona: PersonaCreate | null
}

export type AdolescenteRevision = {
  estado: EstadoValidacion
  persona: PersonaCreate | null
  legajoRegistrado: boolean
  familiares: FamiliarRevision[]
}

export type Revisiones = Record<number, AdolescenteRevision>

export type CambioRevision = Partial<AdolescenteRevision> | ((revision: AdolescenteRevision) => Partial<AdolescenteRevision>)

export type AdolescenteRevisionCardProps = {
  adolescente: AdolescenteSolicitud
  revision: AdolescenteRevision
  resultado: AdolescenteResp | null
  resultadosFamiliares: FamiliarResp[]
  onChange: (cambios: CambioRevision) => void
}

export type AltaFamiliarHistoria = {
  adolescentes: AdolescenteDestino[]
  revisiones: Revisiones
  onAgregar: (id: number, persona: PersonaCreate) => boolean
}

export type AgregarFamiliarValidacionProps = {
  adolescentes: AdolescenteSolicitud[]
  onAgregar: (id: number, persona: PersonaCreate) => boolean
}

export type FamiliarRevisionCardProps = {
  revision: FamiliarRevision
  resultado: FamiliarResp | null
  busquedaRealizada: boolean
  onChange: (cambios: Partial<FamiliarRevision>) => void
  onEliminar: () => void
}

export type AdolescenteDestino = Pick<AdolescenteSolicitud, "id" | "nombre" | "apellido" | "dni" | "sexo">

export type IdentidadFamiliar = Pick<PersonaCreate, "dni" | "sexo">
