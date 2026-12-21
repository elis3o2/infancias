export const getListadoSolicitudesUrl = (): string => "/solicitud"

export const getDetalleSolicitudUrl = (id: number): string => `/validar/${id}`

export const getRegresoSolicitudUrl = (historial: unknown): string =>
  typeof historial === "string" && /^\/historial\/\d+(\?|$)/.test(historial)
    ? historial : getListadoSolicitudesUrl()
