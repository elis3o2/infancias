import { useContext } from "react"
import { AuthContext } from "@/common/context"
import type { AuthContextType } from "@/common/context/types"
import { hasAdmision, hasEntrada } from "@/common/utils/permissions"
import type { SolicitudDetalle } from "./types"

type EstadoSolicitud = Pick<SolicitudDetalle, "equipo" | "validado" | "rechazado">
type Sesion = Pick<AuthContextType, "authTokens" | "userId" | "equipoId" | "groups">

export function permisosSolicitud(solicitud: EstadoSolicitud, sesion: Sesion) {
  const mismoEquipo = sesion.authTokens !== null && sesion.userId !== null
    && sesion.equipoId === (solicitud.equipo?.id ?? null)
  const entrada = hasEntrada(sesion.groups)
  const admision = hasAdmision(sesion.groups)
  const habilitada = mismoEquipo && !solicitud.rechazado
  const puedeValidar = habilitada && !solicitud.validado && entrada
  const puedeComentar = habilitada && solicitud.validado && admision
  const puedeDerivar = puedeComentar
  const puedeAgregarPersonas = habilitada && solicitud.validado && (entrada || admision)

  return {
    puedeValidar,
    puedeComentar,
    puedeDerivar,
    puedeAgregarPersonas,
    puedeOperar: puedeValidar || puedeComentar || puedeDerivar || puedeAgregarPersonas,
  }
}

export function usePermisosSolicitud(solicitud: EstadoSolicitud) {
  return permisosSolicitud(solicitud, useContext(AuthContext))
}
