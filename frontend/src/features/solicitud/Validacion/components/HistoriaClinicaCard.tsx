import type { HistoriaClinicaCardProps } from "../types"
import { Stack, Typography } from "@mui/material"
import { TitledCard } from "@/common/components"
import { DatosSalud } from "@/features/persona"
import { AgregarFamiliarHistoria } from "./Familiar/AgregarFamiliarHistoria"
import { saludDesdeHistoria } from "../utils"
import { formatFecha } from "@/common/utils"

export function HistoriaClinicaCard({ respuestas, pendiente = false, altaFamiliar }: HistoriaClinicaCardProps) {
  return <TitledCard titulo="Personas de la historia clínica familiar" componente={
    respuestas.length === 0 ? <Typography color="text.secondary">{pendiente
      ? "Los integrantes se mostrarán cuando finalice la consulta de historias clínicas."
      : "No se encontraron integrantes adicionales en las historias clínicas consultadas."}</Typography> : (
      <Stack spacing={2}>
        {respuestas.map((persona) => <Stack key={persona.numeroHCI} spacing={1}
          sx={{ p: { xs: 1.5, sm: 2 }, border: "1px solid", borderColor: "divider", borderRadius: 2, minWidth: 0 }}>
          <Typography><strong>{persona.nombre} {persona.apellido}</strong> — DNI {persona.DNI} — Sexo {persona.sexo}</Typography>
          <Typography variant="body2" color="text.secondary">Fecha de nacimiento: {formatFecha(persona.fechaNacimiento)}</Typography>
          <DatosSalud persona={saludDesdeHistoria(persona)} />
          {altaFamiliar && <AgregarFamiliarHistoria integrante={persona} {...altaFamiliar} />}
        </Stack>)}
      </Stack>
    )
  } />
}
