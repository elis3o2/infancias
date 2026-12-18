import { Alert, Button, CircularProgress, Stack } from "@mui/material"
import { ResultadosHistorial } from "./ResultadosHistorial"
import { useBusquedaHistorial } from "./useBusquedaHistorial"

type Props = {
  consulta: string
  onPagina: (pagina: number) => void
}

export function ConsultaHistorial({ consulta, onPagina }: Props) {
  const { datos, error, reintentar, pagina } = useBusquedaHistorial(consulta)

  if (error) {
    return <Alert severity="error" action={<Button onClick={reintentar}>Reintentar</Button>}>{error}</Alert>
  }
  if (!datos) {
    return <Stack role="status" aria-label="Buscando niños" sx={{ alignItems: "center", py: 4 }}><CircularProgress /></Stack>
  }
  return <ResultadosHistorial datos={datos} pagina={pagina} consulta={consulta} onPagina={onPagina} />
}
