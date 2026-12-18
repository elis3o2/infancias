import { Alert, Button, Stack, Typography } from "@mui/material"
import type { ResultadosHistorial as Resultados } from "../types"
import { NinoHistorialCard } from "./NinoHistorialCard"

type Props = { 
  datos: Resultados
  pagina: number
  consulta: string
  onPagina: (pagina: number) => void
}

export function ResultadosHistorial({ datos, pagina, consulta, onPagina }: Props) {
  if (!datos.count) return <Alert severity="info">No se encontraron niños con esos datos. Probá con otro criterio.</Alert>

  return (
    <Stack spacing={2}>
      <Typography role="status">{datos.count} resultado{datos.count === 1 ? "" : "s"}</Typography>
      {datos.results.map((nino) => <NinoHistorialCard key={nino.id} nino={nino} consulta={consulta} />)}
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", justifyContent: "center" }}>
        <Button disabled={!datos.previous} onClick={() => onPagina(pagina - 1)}>Anterior</Button>
        <Typography variant="body2">Página {pagina}</Typography>
        <Button disabled={!datos.next} onClick={() => onPagina(pagina + 1)}>Siguiente</Button>
      </Stack>
    </Stack>
  )
}
