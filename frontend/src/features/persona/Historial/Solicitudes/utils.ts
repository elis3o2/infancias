import type { SolicitudHistorial } from "../types"

export function estadoSolicitudHistorial(solicitud: SolicitudHistorial) {
  if (solicitud.rechazado) return { texto: 'Rechazada', color: 'error' as const }
  if (solicitud.validado) return { texto: 'Validada', color: 'success' as const }
  return { texto: 'Pendiente', color: 'warning' as const }
}
