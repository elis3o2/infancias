import { useState } from "react"
import { Alert, Container, Stack, Typography } from "@mui/material"
import { useSearchParams } from "react-router-dom"
import type { FiltrosHistorial } from "../types"
import { BusquedaHistorialForm } from "./BusquedaHistorialForm"
import { ConsultaHistorial } from "./ConsultaHistorial"
import { leerFiltrosHistorial } from "./filtros"

export function BusquedaNinos() {
  const [params, setParams] = useSearchParams()
  const [intento, setIntento] = useState(0)
  const consulta = params.toString()

  function buscar(filtros: Partial<FiltrosHistorial>) {
    setParams(filtros)
    setIntento((actual) => actual + 1)
  }

  function cambiarPagina(pagina: number) {
    const siguientes = new URLSearchParams(params)
    siguientes.set("page", String(pagina))
    setParams(siguientes)
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Typography variant="h5" component="h1">Historial de niñas, niños y adolescentes</Typography>
        <Typography color="text.secondary">
          Buscá por nombre y apellido, documento o legajo. Si completás varios campos, se combinarán los criterios.
        </Typography>
        <BusquedaHistorialForm
          key={consulta}
          inicial={leerFiltrosHistorial(params)}
          onBuscar={buscar}
          onLimpiar={() => setParams({})}
        />
        {consulta ? (
          <ConsultaHistorial
            key={`${consulta}-${intento}`}
            consulta={consulta}
            onPagina={cambiarPagina}
          />
        ) : (
          <Alert severity="info">
            Ingresá algún dato para buscar. El historial incluye el grupo familiar, las solicitudes de todos los equipos y sus comentarios.
          </Alert>
        )}
      </Stack>
    </Container>
  )
}
