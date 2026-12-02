import { http } from "@/common/api"
import type { APIGeo1, Geolocalizacion } from "./types"


export const getGeo = (direccion: string) : Promise<APIGeo1[]> => {
    return http.get<APIGeo1[]>(`domicilio/geolocalizacion/features?domicilio=${direccion}`).then(res => res.data)
}


export const getDic = (direccion: string) : Promise<Geolocalizacion[]> => {
    return http.get<Geolocalizacion[]>(`domicilio/geolocalizacion/features?domicilio=${direccion}`).then(res => res.data)
}