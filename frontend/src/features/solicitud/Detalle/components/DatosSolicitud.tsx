import { Stack } from "@mui/material"
import type { SolicitudDetalle } from "../../types"
import { ArchivoVistaCard } from "../../Archivo"
import { ContactoCard } from "../../Contacto"
import { DescripcionCard } from "../../Motivo"
import { SolicitudPersonasDetalle } from "../../Personas"

export function DatosSolicitud({ solicitud }: { solicitud: SolicitudDetalle }) {
  return (
    <Stack spacing={{ xs: 2, sm: 3 }}>
      <ContactoCard telefono={solicitud.telefono} correo={solicitud.correo} />
      <SolicitudPersonasDetalle solicitud={solicitud} />
      <DescripcionCard nombre="Descripción" texto={solicitud.descripcion} />
      {solicitud.descripcion_extra && (
        <DescripcionCard nombre="Información agregada" texto={solicitud.descripcion_extra} />
      )}
      <ArchivoVistaCard archivos={solicitud.archivos ?? []} />
    </Stack>
  )
}
