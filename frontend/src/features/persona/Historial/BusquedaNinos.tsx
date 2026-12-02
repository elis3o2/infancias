import { useBusquedaHistorial } from "./useBusquedaHistorial"
import { useState } from 'react'
import { Alert, Button, CircularProgress, Container, Stack, Typography } from '@mui/material'
import { useSearchParams } from 'react-router-dom'

import { leerFiltrosHistorial } from "./utils"

import { BusquedaHistorialForm } from "./BusquedaHistorialForm"
import { ResultadosHistorial } from "./ResultadosHistorial"


export function BusquedaNinos() {
  const [params, setParams] = useSearchParams()
  const consulta = params.toString()
  const [intento, setIntento] = useState(0)
  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Typography variant="h5" component="h1">Historial de niñas, niños y adolescentes</Typography>
        <Typography color="text.secondary">Buscá por nombre y apellido, documento o legajo. Si completás varios campos, se combinarán los criterios.</Typography>
        <BusquedaHistorialForm key={consulta} inicial={leerFiltrosHistorial(params)} onLimpiar={() => setParams({})}
          onBuscar={(filtros) => { setParams(filtros); setIntento((actual) => actual + 1) }} />
        {consulta ? <ConsultaHistorial key={`${consulta}-${intento}`} consulta={consulta}
          onPagina={(pagina) => { const siguientes = new URLSearchParams(params); siguientes.set('page', String(pagina)); setParams(siguientes) }} />
          : <Alert severity="info">Ingresá algún dato para buscar. El historial incluye solicitudes de todos los equipos y sus comentarios.</Alert>}
      </Stack>
    </Container>
  )
}

function ConsultaHistorial({ consulta, onPagina }: { consulta: string; onPagina: (pagina: number) => void }) {
  const { datos, error, setIntento, pagina } = useBusquedaHistorial(consulta)
  if (error) return <Alert severity="error" action={<Button onClick={() => setIntento((actual) => actual + 1)}>Reintentar</Button>}>{error}</Alert>
  if (!datos) return <Stack role="status" aria-label="Buscando niños" sx={{ alignItems: 'center', py: 4 }}><CircularProgress /></Stack>
  return <ResultadosHistorial datos={datos} pagina={pagina} consulta={consulta} onPagina={onPagina} />
}
