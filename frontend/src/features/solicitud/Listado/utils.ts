import type { SolicitudSimple } from "../types"

type EstadoSolicitud = {
  label: string
  accent: string
  background: string
  text: string
}

export function getEstado(solicitud: SolicitudSimple): EstadoSolicitud {
  if (solicitud.rechazado) {
    return { label: "Rechazada", accent: "#DC2626", background: "#FEE2E2", text: "#991B1B" }
  }
  if (solicitud.validado) {
    return { label: "Validada", accent: "#16A34A", background: "#DCFCE7", text: "#166534" }
  }
  return { label: "Pendiente", accent: "#D97706", background: "#FEF3C7", text: "#92400E" }
}

export function getFechaRelevante(solicitud: SolicitudSimple): string {
  if ((solicitud.validado || solicitud.rechazado) && solicitud.fecha_hora_modificacion) {
    return solicitud.fecha_hora_modificacion
  }
  return solicitud.fecha_hora_creacion
}

export function formatRelativo(fecha: string): string {
  const timestamp = new Date(fecha).getTime()
  if (Number.isNaN(timestamp)) return "—"

  const diferenciaMinutos = Math.max(0, Math.round((Date.now() - timestamp) / 60_000))
  if (diferenciaMinutos < 1) return "recién"
  if (diferenciaMinutos < 60) return `${diferenciaMinutos} min`

  const diferenciaHoras = Math.round(diferenciaMinutos / 60)
  if (diferenciaHoras < 24) return `${diferenciaHoras} h`

  const diferenciaDias = Math.round(diferenciaHoras / 24)
  if (diferenciaDias === 1) return "ayer"
  if (diferenciaDias < 30) return `${diferenciaDias} días`

  const diferenciaMeses = Math.round(diferenciaDias / 30)
  return `${diferenciaMeses} ${diferenciaMeses === 1 ? "mes" : "meses"}`
}

