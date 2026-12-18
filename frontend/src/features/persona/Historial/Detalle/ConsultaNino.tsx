import { Alert, Button, CircularProgress, Stack } from "@mui/material"
import { HistorialNinoDetalle } from "./HistorialNinoDetalle"
import { useHistorialNino } from "./useHistorialNino"

export function ConsultaNino({ id }: { id: number }) {
  const { historial, error, reintentar } = useHistorialNino(id)

  if (error) {
    return <Alert severity="error" action={<Button onClick={reintentar}>Reintentar</Button>}>{error}</Alert>
  }
  if (!historial) {
    return <Stack role="status" aria-label="Cargando historial" sx={{ alignItems: "center", py: 4 }}><CircularProgress /></Stack>
  }
  return <HistorialNinoDetalle historial={historial} />
}
