import { useEffect, useState } from "react"
import { getCiudadanoData } from "../../Consulta/api"
import { aplicarSalud, integrantesHistorias, obtenerDatosSalud, useHistoriasClinicas, type DatosSaludPersona } from "../../Salud"
import { grupoConHistorias } from "./grupoFamiliar"
import type { HistorialNino } from "../types"

export function useGrupoFamiliar(historial: HistorialNino) {
  const { persona, nino } = historial
  const [consulta, setConsulta] = useState<{ salud: DatosSaludPersona | null; error: boolean } | null>(null)
  const [intento, setIntento] = useState(0)
  const sexo = nino.sexo === "M" || nino.sexo === "F" || nino.sexo === "X" ? nino.sexo : null
  const consultar = !persona && sexo !== null
  useEffect(() => {
    if (!consultar || !sexo) return
    const controller = new AbortController()
    void getCiudadanoData([{ id: nino.id, dni: nino.dni, sexo }], [], controller.signal)
      .then((respuesta) => {
        if (controller.signal.aborted) return
        const datos = respuesta.adolescentes[0]?.persona ?? respuesta.adolescentes[0]?.ciudadano
        setConsulta({ salud: datos ? obtenerDatosSalud(datos) : null, error: false })
      }).catch(() => {
        if (!controller.signal.aborted) setConsulta({ salud: null, error: true })
      })
    return () => controller.abort()
  }, [consultar, nino.id, nino.dni, sexo, intento])
  const salud = persona ?? consulta?.salud ?? null
  const historias = useHistoriasClinicas([salud])
  const grupo = grupoConHistorias(historial.grupo_familiar ?? [], integrantesHistorias(historias.consultas), nino)
  return {
    grupo, historias,
    salud: salud ? aplicarSalud(salud, nino.dni, nino.sexo, historias.consultas) : null,
    cargandoIdentidad: consultar && consulta === null,
    errorIdentidad: consultar && consulta?.error === true,
    reintentarIdentidad: () => { setConsulta(null); setIntento((valor) => valor + 1) },
  }
}
