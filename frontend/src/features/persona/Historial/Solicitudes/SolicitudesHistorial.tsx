import { Alert, Stack } from "@mui/material"
import type { SolicitudHistorial } from "../types"
import { SolicitudHistorialCard } from "./SolicitudHistorialCard"

export function SolicitudesHistorial({ solicitudes }: { solicitudes: SolicitudHistorial[] }) {
  if (!solicitudes.length) return <Alert severity="info">No hay solicitudes registradas.</Alert>

  return (
    <Stack spacing={2}>
      {solicitudes.map((solicitud) => <SolicitudHistorialCard key={solicitud.id} solicitud={solicitud} />)}
    </Stack>
  )
}
