import { http } from "@/common/api"
import type { Solicitud } from "../types"
import type { AdolescenteAdmisionInput, FamiliarAdmisionInput } from "../contracts"
import { SOLICITUDES_URL } from "../endpoint"


export const derivarSolicitud = (idSolicitud: number, idDerivacion: number): Promise<void> =>
  http
    .put<void>(`${SOLICITUDES_URL}${idSolicitud}/derivar/`, { equipo_id: idDerivacion })
    .then(() => undefined)


export const agregarFamiliarSolicitud = (id: number, datos: FamiliarAdmisionInput): Promise<Solicitud> =>
  http.post<Solicitud>(`${SOLICITUDES_URL}${id}/familiares/`, datos).then(({ data }) => data)


export const agregarAdolescenteSolicitud = (id: number, datos: AdolescenteAdmisionInput): Promise<Solicitud> =>
  http.post<Solicitud>(`${SOLICITUDES_URL}${id}/adolescentes/`, datos).then(({ data }) => data)