import { http } from "@/common/api"
import type { RespCiudadano, Ciudadano } from "./types"


export const getCiudadanoData = (
    adolescentes: { id: number; sexo: "M" | "F" | "X"; dni: string }[],
    familiares: { id: number; sexo: "M" | "F" | "X"; dni: string }[],
    signal?: AbortSignal,
): Promise<RespCiudadano> => {

    return http.get<RespCiudadano>(
        "persona/ciudadano/",
        {
            signal,
            params: {
                adolescentes: JSON.stringify(adolescentes),
                familiares: JSON.stringify(familiares),
            },
        }
    ).then(response => response.data)
}


export const getCiudadano = async (dni: string, sexo: "M" | "F" | "X"): Promise<Ciudadano> => {
  const respuesta = await getCiudadanoData([{ id: 0, dni, sexo }], [])
  const ciudadano = respuesta.adolescentes[0]?.ciudadano

  if (!ciudadano) {
    throw new Error("No se encontraron datos en RENAPER.")
  }

  return ciudadano
}