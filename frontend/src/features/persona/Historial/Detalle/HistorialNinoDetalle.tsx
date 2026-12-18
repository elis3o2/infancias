import { Stack } from "@mui/material"
import type { HistorialNino } from "../types"
import { EstadoGrupoFamiliar } from "../GrupoFamiliar/EstadoGrupoFamiliar"
import { useGrupoFamiliar } from "../GrupoFamiliar/useGrupoFamiliar"
import { ResumenNino } from "./ResumenNino"
import { SeccionesHistorial } from "./SeccionesHistorial"

export function HistorialNinoDetalle({ historial }: { historial: HistorialNino }) {
  const familia = useGrupoFamiliar(historial)

  return (
    <Stack spacing={3}>
      <ResumenNino nino={historial.nino} salud={familia.salud} />

      <EstadoGrupoFamiliar
        cargandoIdentidad={familia.cargandoIdentidad}
        errorIdentidad={familia.errorIdentidad}
        reintentarIdentidad={familia.reintentarIdentidad}
        historias={familia.historias}
      />
      <SeccionesHistorial
        solicitudes={historial.solicitudes}
        integrantes={familia.grupo}
        pendiente={familia.cargandoIdentidad || familia.historias.cargando}
      />
    </Stack>
  )
}
