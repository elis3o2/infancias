import { obtenerDatosSalud, type DatosSaludPersona } from "../../Salud/DatosSalud/datosSalud"
import type { PersonaHistoriaFamiliar } from "../../Salud/types"
import type { IntegranteGrupoFamiliar, NinoHistorial } from "../types"

function saludHistoria(persona: PersonaHistoriaFamiliar): DatosSaludPersona {
  return obtenerDatosSalud({
    hc: persona.numeroHCI, hcf: persona.hcf,
    discapacidades: persona.flag_discapacidades,
    consumos_problematicos: persona.flag_consumos_problematicos,
    intentos_de_suicidio: persona.flag_intentos_de_suicidio,
    problemas_socioambientales: persona.flag_problemas_socioambientales,
    violencias: persona.flag_violencias,
  })
}

export function grupoConHistorias(
  registrados: IntegranteGrupoFamiliar[], historias: PersonaHistoriaFamiliar[], nino: NinoHistorial,
): IntegranteGrupoFamiliar[] {
  const grupo = registrados.map((item) => ({ ...item, datos: { ...item.datos }, origenes: [...item.origenes] }))
  for (const persona of historias) {
    const dni = String(persona.DNI ?? "").trim()
    if (dni === nino.dni.trim() && persona.sexo === nino.sexo) continue
    const existente = grupo.find((item) => dni && item.datos.dni?.trim() === dni && item.datos.sexo === persona.sexo)
    if (existente) {
      // Conservar identidad, contactos y vínculos registrados; completar salud por identidad.
      if (!existente.datos.hc || existente.datos.hc === persona.numeroHCI) {
        const salud = saludHistoria(persona)
        existente.datos = {
          ...existente.datos,
          ...salud,
          hcf: salud.hcf ?? existente.datos.hcf,
        }
      }
      if (!existente.origenes.includes("Historia clínica familiar")) existente.origenes.push("Historia clínica familiar")
    } else {
      grupo.push({
        id: `hc:${persona.numeroHCI}`, validado: false, vinculos: [], solicitudes: [],
        origenes: ["Historia clínica familiar"],
        datos: {
          nombre: persona.nombre, apellido: persona.apellido, dni, sexo: persona.sexo,
          fecha_nacimiento: persona.fechaNacimiento, ...saludHistoria(persona)
        },
      })
    }
  }
  return grupo
}
