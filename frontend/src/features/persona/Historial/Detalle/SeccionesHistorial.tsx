import { useState } from "react"
import { Box, Tab, Tabs } from "@mui/material"
import type { IntegranteGrupoFamiliar, SolicitudHistorial } from "../types"
import { GrupoFamiliarHistorial } from "../GrupoFamiliar/GrupoFamiliarHistorial"
import { IntervencionesHistorial } from "../Intervenciones/IntervencionesHistorial"
import { intervencionesDelHistorial } from "../Intervenciones/intervenciones"
import { SolicitudesHistorial } from "../Solicitudes/SolicitudesHistorial"

type Props = {
  solicitudes: SolicitudHistorial[]
  integrantes: IntegranteGrupoFamiliar[]
  pendiente: boolean
}

type Seccion = "solicitudes" | "intervenciones" | "familia"

export function SeccionesHistorial({ solicitudes, integrantes, pendiente }: Props) {
  const [seccion, setSeccion] = useState<Seccion>("solicitudes")
  const intervenciones = intervencionesDelHistorial(solicitudes)
  const secciones = [
    { id: "solicitudes", titulo: `Solicitudes (${solicitudes.length})`, contenido: <SolicitudesHistorial solicitudes={solicitudes} /> },
    { id: "intervenciones", titulo: `Intervenciones (${intervenciones.length})`, contenido: <IntervencionesHistorial intervenciones={intervenciones} /> },
    { id: "familia", titulo: `Grupo familiar (${integrantes.length})`, contenido: <GrupoFamiliarHistorial integrantes={integrantes} pendiente={pendiente} /> },
  ] as const

  return (
    <>
      <Tabs
        value={seccion}
        onChange={(_, valor: Seccion) => setSeccion(valor)}
        variant="scrollable"
        allowScrollButtonsMobile
        aria-label="Secciones del historial"
      >
        {secciones.map(({ id, titulo }) => (
          <Tab key={id} value={id} id={`historial-${id}-tab`} aria-controls={`historial-${id}-panel`} label={titulo} />
        ))}
      </Tabs>
      {secciones.map(({ id, contenido }) => (
        <Box key={id} role="tabpanel" hidden={seccion !== id} id={`historial-${id}-panel`} aria-labelledby={`historial-${id}-tab`}>
          {seccion === id && contenido}
        </Box>
      ))}
    </>
  )
}
