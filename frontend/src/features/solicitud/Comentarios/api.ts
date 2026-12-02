import { http } from "@/common/api"
import type { SolicitudComentario } from "../types"
import { SOLICITUDES_URL } from "../endpoint"


export const comentarSolicitud = (id: number, comentario: string): Promise<SolicitudComentario> =>
  http.post<SolicitudComentario>(`${SOLICITUDES_URL}${id}/comentar/`, { comentario })
    .then(({ data }) => data)


export const editarComentarioSolicitud = (id: number, comentarioId: number, comentario: string): Promise<SolicitudComentario> =>
  http.patch<SolicitudComentario>(`${SOLICITUDES_URL}${id}/comentarios/${comentarioId}/`, { comentario })
    .then(({ data }) => data)