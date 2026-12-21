import { http } from "@/common/api"
import type { Departamento, Provincia } from "../Domicilio"


export const getProvincias = () : Promise<Provincia[]> => {
    return http.get<Provincia[]>(`domicilio/provincia/`).then(res => res.data)
}


export const getDepartamentos = (id_provincia: number) : Promise<Departamento[]> => {
    return http.get<Departamento[]>(`domicilio/departamento/?id_provincia=${id_provincia}`).then(res => res.data)
}


export const getDepartamento = (id: number): Promise<Departamento> =>
    http.get<Departamento>(`domicilio/departamento/${id}/`).then(res => res.data)
