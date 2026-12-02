import { http } from "@/common/api"
import type { SolicitudCreate, SolicitudDetalle } from "../types"
import { SOLICITUDES_URL } from "../endpoint"


/** Serializes the request and its attachments using the names expected by the API. */
export const postSolicitud = (solicitud: SolicitudCreate): Promise<SolicitudDetalle> => {
  const formData = new FormData()

  formData.append("adolescentes", JSON.stringify(solicitud.adolescentes))
  formData.append("relaciones_adolescentes", JSON.stringify(solicitud.relaciones_adolescentes))
  if (solicitud.id_institucion !== undefined) {
    formData.append("id_institucion", String(solicitud.id_institucion))
  } else {
    formData.append("institucion", JSON.stringify(solicitud.institucion))
  }
  formData.append("correo", solicitud.correo.trim())
  formData.append("telefono", solicitud.telefono.trim())
  formData.append("id_motivo", String(solicitud.id_motivo))
  formData.append("descripcion", solicitud.descripcion.trim())

  solicitud.archivos.forEach((archivo) => {
    formData.append("archivos", archivo, archivo.name)
  })

  // Quita el JSON predeterminado para que el navegador genere el multipart y su boundary.
  return http.post<SolicitudDetalle>(SOLICITUDES_URL, formData, {
    headers: { "Content-Type": undefined },
  }).then(({ data }) => data)
}