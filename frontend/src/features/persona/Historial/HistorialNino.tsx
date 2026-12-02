import { useHistorialNino } from "./useHistorialNino"

import { Alert, Button, CircularProgress, Container, Stack } from '@mui/material'
import { Link, useParams, useSearchParams } from 'react-router-dom'

import { HistorialNinoDetalle } from "./HistorialNinoDetalle"


export function HistorialNino() {
  const { id } = useParams()
  const [params] = useSearchParams()
  return <Container maxWidth="lg" sx={{ py: 3 }}>
    <Stack spacing={3}>
      <Button component={Link} to={`/historial?${params.toString()}`} sx={{ alignSelf: 'flex-start' }}>Volver a la búsqueda</Button>
      {id && /^[1-9][0-9]*$/.test(id) && Number.isSafeInteger(Number(id))
        ? <ConsultaNino key={id} id={Number(id)} /> : <Alert severity="error">El niño indicado no es válido.</Alert>}
    </Stack>
  </Container>
}

function ConsultaNino({ id }: { id: number }) {
  const { historial, error, setIntento } = useHistorialNino(id)
  if (error) return <Alert severity="error" action={<Button onClick={() => setIntento((actual) => actual + 1)}>Reintentar</Button>}>{error}</Alert>
  if (!historial) return <Stack role="status" aria-label="Cargando historial" sx={{ alignItems: 'center', py: 4 }}><CircularProgress /></Stack>
  return <HistorialNinoDetalle historial={historial} />
}
