import type { IntervencionHistorial, SolicitudHistorial } from "../types"

export function intervencionesDelHistorial(solicitudes: SolicitudHistorial[]): IntervencionHistorial[] {
  return solicitudes.flatMap((solicitud) => solicitud.comentarios.map((comentario) => ({
    ...comentario, solicitud: solicitud.id, motivo: solicitud.motivo, equipo: solicitud.equipo,
  }))).sort((a, b) => Date.parse(b.fecha_hora_creacion) - Date.parse(a.fecha_hora_creacion) || b.id - a.id)
}
