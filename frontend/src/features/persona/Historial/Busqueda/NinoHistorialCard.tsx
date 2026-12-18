import { Button, Chip, Paper, Stack, Typography } from "@mui/material"
import { Link } from "react-router-dom"
import type { NinoHistorial } from "../types"

type Props = { nino: NinoHistorial; consulta: string }

export function NinoHistorialCard({ nino, consulta }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
        <Stack spacing={0.75} sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ overflowWrap: 'anywhere' }}>{nino.nombre} {nino.apellido}</Typography>
          <Typography variant="body2">DNI {nino.dni} · Sexo {nino.sexo} · Legajo {nino.legajo ?? 'Sin asignar'} · Carpeta {nino.carpeta ?? 'Sin asignar'}</Typography>
          {!nino.validado && <Chip label="Datos declarados · Sin validar" size="small" sx={{ alignSelf: 'flex-start' }} />}
        </Stack>
        <Button component={Link} to={`/historial/${nino.id}?${consulta}`} variant="outlined"
          aria-label={`Ver historial de ${nino.nombre} ${nino.apellido}`}>Ver historial</Button>
      </Stack>
    </Paper>
  )
}
