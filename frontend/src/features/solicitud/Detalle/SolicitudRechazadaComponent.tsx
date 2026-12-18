import { Stack } from "@mui/material"
import type { SolicitudRechazada } from "../types"
import { DescripcionCard } from "../Motivo"
import { DatosSolicitud } from "./DatosSolicitud"

type Props = {
  solicitud: SolicitudRechazada
}

export const SolicitudRechazadaComponent = ({ solicitud }: Props) => (
  <Stack spacing={{ xs: 2, sm: 3 }}>
    <DatosSolicitud solicitud={solicitud} />
    <DescripcionCard nombre="Motivo del rechazo" texto={solicitud.motivo_rechazo} />
  </Stack>
)
