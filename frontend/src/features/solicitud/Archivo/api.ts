import { http } from "@/common/api"


export const getArchivoById = (id: number): Promise<Blob> =>
  http.get<Blob>(`solicitud/archivo/${id}/descargar/`, { responseType: "blob" }).then(({ data }) => data)
