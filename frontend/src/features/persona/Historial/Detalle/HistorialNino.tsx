import { Alert, Button, Container, Stack } from "@mui/material"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { ConsultaNino } from "./ConsultaNino"

export function HistorialNino() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const idValido = id && /^[1-9][0-9]*$/.test(id) && Number.isSafeInteger(Number(id))

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Button component={Link} to={`/historial?${params.toString()}`} sx={{ alignSelf: "flex-start" }}>
          Volver a la búsqueda
        </Button>
        {idValido ? <ConsultaNino key={id} id={Number(id)} /> : <Alert severity="error">El niño indicado no es válido.</Alert>}
      </Stack>
    </Container>
  )
}
