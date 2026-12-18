import { Chip, Paper, Stack, Typography } from "@mui/material"
import { formatFecha } from "@/common/utils"
import { LegajoCarpetaVista } from "../../Formulario"
import { DatosSalud, type DatosSaludPersona } from "../../Salud"
import type { NinoHistorial } from "../types"

type Props = {
  nino: NinoHistorial
  salud: DatosSaludPersona | null
}

export function ResumenNino({ nino, salud }: Props) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
      <Stack spacing={1.5}>
        <Typography variant="h5" component="h1" sx={{ overflowWrap: "anywhere" }}>{nino.nombre} {nino.apellido}</Typography>
        <Typography>DNI {nino.dni} · Sexo {nino.sexo}</Typography>
        <Typography variant="body2">Fecha de nacimiento: {formatFecha(nino.fecha_nacimiento)}</Typography>
        <LegajoCarpetaVista legajo={nino.legajo} carpeta={nino.carpeta} />
        <Chip
          label={nino.validado ? "Identidad validada" : "Datos declarados · Sin validar"}
          size="small"
          color={nino.validado ? "success" : "default"}
          sx={{ alignSelf: "flex-start" }}
        />
        {salud && <DatosSalud persona={salud} />}
      </Stack>
    </Paper>
  )
}
