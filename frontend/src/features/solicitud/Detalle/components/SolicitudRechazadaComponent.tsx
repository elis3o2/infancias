import type { SolicitudRechazadaComponentProps } from "../types"
import { Stack } from "@mui/material"
import { DescripcionCard } from "../../Motivo"
import { DatosSolicitud } from "./DatosSolicitud"

export const SolicitudRechazadaComponent = ({ solicitud }: SolicitudRechazadaComponentProps) => (
  <Stack spacing={{ xs: 2, sm: 3 }}>
    <DatosSolicitud solicitud={solicitud} />
    <DescripcionCard nombre="Motivo del rechazo" texto={solicitud.motivo_rechazo} />
  </Stack>
)
