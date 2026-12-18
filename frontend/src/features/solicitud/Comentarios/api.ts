import { http } from "@/common/api"
import type { SolicitudComentario } from "../types"


export const comentarSolicitud = (id: number, comentario: string): Promise<SolicitudComentario> =>
  http.post<SolicitudComentario>(`solicitud/solicitud/${id}/comentar/`, { comentario })
    .then(({ data }) => data)


export const editarComentarioSolicitud = (id: number, comentarioId: number, comentario: string): Promise<SolicitudComentario> =>
  http.patch<SolicitudComentario>(`solicitud/solicitud/${id}/comentarios/${comentarioId}/`, { comentario })
    .then(({ data }) => data)