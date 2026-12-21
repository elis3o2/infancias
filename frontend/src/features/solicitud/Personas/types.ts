import type { Familiar } from "@/features/persona/Familiar/types"
import type { AdolescenteSolicitud, SolicitudDetalle } from "../types"

export type AdolescenteDetalleProps = {
  adolescente: AdolescenteSolicitud
  familiares: Familiar[]
  validada: boolean
}

export type FamiliaresDetalleProps = {
  familiares: Familiar[]
  validada?: boolean
}

export type RelacionesAdolescentesCardProps = Pick<SolicitudDetalle, "adolescentes" | "relaciones_adolescentes">
