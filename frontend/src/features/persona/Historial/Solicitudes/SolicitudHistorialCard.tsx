import { Alert, CardActionArea, Chip, Paper, Stack, Typography } from "@mui/material"
import { Link, useLocation } from "react-router-dom"
import { formatFechaHora } from "@/common/utils"
import type { SolicitudHistorial } from "../types"
import { estadoSolicitudHistorial } from "./estadoSolicitud"

export function SolicitudHistorialCard({ solicitud }: { solicitud: SolicitudHistorial }) {
  const estado = estadoSolicitudHistorial(solicitud)
  const location = useLocation()
  return (
    <Paper component="article" variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <CardActionArea component={Link} to={`/validar/${solicitud.id}`}
        state={{ historial: `${location.pathname}${location.search}` }}
        aria-label={`Ver solicitud #${solicitud.id} completa`}
        sx={{ p: { xs: 2, sm: 3 }, color: "inherit", textDecoration: "none" }}>
      <Stack spacing={1.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="h6">Solicitud #{solicitud.id} · {solicitud.motivo}</Typography>
          <Chip label={estado.texto} color={estado.color} size="small" />
        </Stack>
        <Typography variant="body2" color="text.secondary">Equipo actual: {solicitud.equipo} · Creada: {formatFechaHora(solicitud.fecha_hora_creacion)}</Typography>
        {solicitud.fecha_hora_entrada && <Typography variant="body2">Procesada en entrada: {formatFechaHora(solicitud.fecha_hora_entrada)}</Typography>}
        {solicitud.fecha_hora_admision && <Typography variant="body2">Derivada desde admisión: {formatFechaHora(solicitud.fecha_hora_admision)}</Typography>}
        <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{solicitud.descripcion || 'Sin descripción.'}</Typography>
        {solicitud.descripcion_extra && <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>Información agregada: {solicitud.descripcion_extra}</Typography>}
        {solicitud.rechazado && solicitud.motivo_rechazo && <Alert severity="error" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>Motivo del rechazo: {solicitud.motivo_rechazo}</Alert>}
        <Typography variant="caption" color="text.secondary">{solicitud.comentarios.length} intervención{solicitud.comentarios.length === 1 ? '' : 'es'} registrada{solicitud.comentarios.length === 1 ? '' : 's'}</Typography>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>Ver solicitud completa →</Typography>
      </Stack>
      </CardActionArea>
    </Paper>
  )
}
