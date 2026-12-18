import { Chip, Paper, Stack, Typography } from "@mui/material"
import { formatFecha } from "@/common/utils"
import { LegajoCarpetaVista } from "../../Formulario"
import { DatosSalud } from "../../Salud"
import type { IntegranteGrupoFamiliar } from "../types"

export function IntegranteGrupoFamiliarCard({ integrante }: { integrante: IntegranteGrupoFamiliar }) {
  const { datos, validado, vinculos, origenes, solicitudes } = integrante

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3 }}>
      <Stack spacing={1.5}>
        <Typography variant="h6" sx={{ overflowWrap: "anywhere" }}>{datos.nombre} {datos.apellido}</Typography>
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
          <Chip label={validado ? "Identidad validada" : "Sin validar en el sistema"}
            color={validado ? "success" : "default"} size="small" />
          {origenes.map((origen) => <Chip key={origen} label={origen} size="small" variant="outlined" />)}
        </Stack>

        <Typography>Vínculo: {vinculos.join(" · ") || "Sin informar"}</Typography>
        <Typography>DNI: {datos.dni || "Sin informar"} · Sexo: {datos.sexo || "Sin informar"}</Typography>
        <Typography>Fecha de nacimiento: {datos.fecha_nacimiento ? formatFecha(datos.fecha_nacimiento) : "Sin informar"}</Typography>
        <Typography>Teléfono: {datos.telefono || "Sin informar"}</Typography>
        <Typography sx={{ overflowWrap: "anywhere" }}>Domicilio: {datos.domicilio?.nombre || "Sin informar"}</Typography>
        <LegajoCarpetaVista legajo={datos.legajo?.id_insert ?? datos.legajo?.id} carpeta={datos.legajo?.carpeta?.id_insert ?? datos.legajo?.carpeta?.id} />

        <DatosSalud persona={datos} />
        {solicitudes.length > 0 &&
          <Typography variant="body2" color="text.secondary">
            Registrado en solicitudes: {solicitudes.map((id) => `#${id}`).join(", ")}
          </Typography>}
      </Stack>
    </Paper>
  )
}
