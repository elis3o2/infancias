import type { PersonaCreate } from "@/features/persona/Persona/types"
import type { Solicitud } from "../types"

export type BuscarPersonaAdmisionProps = { tipo: TipoAltaAdmision; onEncontrada: (persona: PersonaConsultada) => void }

export type DatosPersonaAdmisionProps = {
  tipo: TipoAltaAdmision
  persona: PersonaCreate
  legajoRegistrado: boolean
  onChange: (persona: PersonaCreate) => void
}

export type PersonasAdmisionProps = {
  solicitud: Solicitud
  bloqueado: boolean
  onActualizar: (solicitud: Solicitud) => void
  onGuardando: (guardando: boolean) => void
}

export type AltaPersonaAdmisionProps = PersonasAdmisionProps & { tipo: TipoAltaAdmision; onCancelar: () => void }

export type SolicitudValidadaProps = {
  solicitud: Solicitud
  onActualizar: (solicitud: Solicitud) => void
}

export type TipoAltaAdmision = "familiar" | "adolescente"

export type PersonaConsultada = { persona: PersonaCreate; legajoRegistrado: boolean }
