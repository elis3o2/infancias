import { Alert, Stack } from "@mui/material"
import type { IntervencionHistorial } from "../types"
import { IntervencionHistorialCard } from "./IntervencionHistorialCard"

export function IntervencionesHistorial({ intervenciones }: { intervenciones: IntervencionHistorial[] }) {
  if (!intervenciones.length) return <Alert severity="info">Todavía no hay intervenciones: las solicitudes no tienen comentarios.</Alert>

  return (
    <Stack spacing={2}>
      {intervenciones.map((intervencion) => <IntervencionHistorialCard key={intervencion.id} intervencion={intervencion} />)}
    </Stack>
  )
}
