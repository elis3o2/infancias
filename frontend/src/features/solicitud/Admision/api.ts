import { http } from "@/common/api"
import type { Solicitud, AdolescenteAdmisionInput, FamiliarAdmisionInput } from "../types"

export const derivarSolicitud = (idSolicitud: number, idDerivacion: number): Promise<void> =>
  http
    .put<void>(`solicitud/solicitud/${idSolicitud}/derivar/`, { equipo_id: idDerivacion })
    .then(() => undefined)

export const agregarFamiliarSolicitud = (id: number, datos: FamiliarAdmisionInput): Promise<Solicitud> =>
  http.post<Solicitud>(`solicitud/solicitud/${id}/familiares/`, datos).then(({ data }) => data)

export const agregarAdolescenteSolicitud = (id: number, datos: AdolescenteAdmisionInput): Promise<Solicitud> =>
  http.post<Solicitud>(`solicitud/solicitud/${id}/adolescentes/`, datos).then(({ data }) => data)
