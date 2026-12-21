import { Alert, Stack } from "@mui/material"
import type { IntegranteGrupoFamiliar } from "../types"
import { IntegranteGrupoFamiliarCard } from "./IntegranteGrupoFamiliarCard"

type Props = {
  integrantes: IntegranteGrupoFamiliar[]
  pendiente: boolean
}

export function GrupoFamiliarHistorial({ integrantes, pendiente }: Props) {
  if (!integrantes.length) {
    return (
      <Alert severity="info">
        {pendiente ? "Consultando los integrantes del grupo familiar…"
          : "No se encontraron integrantes del grupo familiar en los registros disponibles."}
      </Alert>
    )
  }

  return (
    <Stack spacing={2}>
      {integrantes.map((integrante) => <IntegranteGrupoFamiliarCard key={integrante.id} integrante={integrante} />)}
    </Stack>
  )
}
