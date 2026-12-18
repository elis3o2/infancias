import type { IdentidadConsulta, PersonasConsulta, Revisiones, FamiliarRevision, AdolescenteDestino, IdentidadFamiliar, AdolescenteRevision } from "./types"
import { getCiudadanoData } from "@/features/persona/Consulta/api"
import { aplicarSalud, integrantesHistorias, numeroHC, obtenerDatosSalud } from "@/features/persona/Salud/utils"
import type { RespCiudadano, AdolescenteResp, FamiliarResp } from "@/features/persona/Consulta/types"
import type { HistoriasConsultadas, PersonaHistoriaFamiliar } from "@/features/persona/Salud/types"
import type { PersonaCreate } from "@/features/persona/Persona/types"
import type { Vinculo } from "@/features/persona/Vinculo/types"
import { familiarValidacionInput, personaValidacionInput } from "../utils"
import type { FamiliarValidacionInput, SolicitudCrud, SolicitudValidacionInput } from "../types"
import { esFechaISO } from "@/common/utils"

const clave = (dni: string | number, sexo: string) => `${String(dni).trim()}:${sexo}`
const unicos = (personas: IdentidadConsulta[]) => [...new Map(personas.map((persona) => [persona.id, persona])).values()]

export function obtenerPendientes(personas: PersonasConsulta, respuesta: RespCiudadano | null): PersonasConsulta {
  return {
    adolescentes: unicos(personas.adolescentes).filter((persona) => !respuesta?.adolescentes.some((item) => item.id === persona.id)),
    familiares: unicos(personas.familiares).filter((persona) => !respuesta?.familiares.some((item) => item.id === persona.id)),
  }
}

function unirResultados(anteriores: RespCiudadano, nuevos: RespCiudadano, personas: PersonasConsulta): RespCiudadano {
  const adolescentes = [...anteriores.adolescentes, ...nuevos.adolescentes]
  const familiares = [...anteriores.familiares, ...nuevos.familiares]
  const identidades = new Set([...personas.adolescentes, ...personas.familiares].map((item) => clave(item.dni, item.sexo)))
  const historias = new Set([...adolescentes, ...familiares].flatMap((item) => {
    const hc = (item.persona ?? item.ciudadano)?.hc
    return hc == null ? [] : [String(hc)]
  }))
  const miembros = new Map([...anteriores.hcf, ...nuevos.hcf].map((item) => [item.numeroHCI, item]))
  return {
    adolescentes, familiares,
    hcf: [...miembros.values()].filter((item) =>
      !identidades.has(clave(item.DNI, item.sexo)) && !historias.has(String(item.numeroHCI)),
    ),
  }
}

/** Una identidad por petición, sin reintentos ni almacenamiento persistente. */
export async function consultarPorEtapas(
  personas: PersonasConsulta,
  anteriores: RespCiudadano | null,
  onResultado: (acumulado: RespCiudadano) => void,
  signal?: AbortSignal,
  consultar = getCiudadanoData,
): Promise<RespCiudadano> {
  let acumulado: RespCiudadano = anteriores ?? { adolescentes: [], familiares: [], hcf: [] }
  const pendientes = obtenerPendientes(personas, acumulado)
  const grupos = new Map<string, PersonasConsulta>()
  for (const tipo of ["adolescentes", "familiares"] as const) {
    for (const persona of pendientes[tipo]) {
      const identidad = clave(persona.dni, persona.sexo)
      const grupo = grupos.get(identidad) ?? { adolescentes: [], familiares: [] }
      grupo[tipo].push(persona)
      grupos.set(identidad, grupo)
    }
  }
  for (const grupo of grupos.values()) {
    signal?.throwIfAborted()
    const respuesta = await consultar(grupo.adolescentes, grupo.familiares, signal)
    signal?.throwIfAborted()
    for (const tipo of ["adolescentes", "familiares"] as const) {
      if (grupo[tipo].some((persona) => !respuesta[tipo].some((item) => item.id === persona.id))) {
        throw new Error("La consulta devolvió una respuesta incompleta. Los datos obtenidos anteriormente se conservaron.")
      }
    }
    acumulado = unirResultados(acumulado, respuesta, personas)
    onResultado(acumulado)
  }
  return acumulado
}

export function completarResultado<T extends AdolescenteResp | FamiliarResp>(item: T, historias: HistoriasConsultadas): T {
  return { ...item,
    persona: item.persona ? aplicarSalud(item.persona, item.persona.dni, item.persona.sexo, historias) : null,
    ciudadano: item.ciudadano ? aplicarSalud(item.ciudadano, item.ciudadano.nroDocumento, item.ciudadano.sexo, historias) : null,
  }
}

export function completarConsulta(datos: RespCiudadano, personas: PersonasConsulta, historias: HistoriasConsultadas): RespCiudadano {
  const identidades = new Set([...personas.adolescentes, ...personas.familiares].map((item) => `${item.dni}:${item.sexo}`))
  const hcis = new Set([...datos.adolescentes, ...datos.familiares].map((item) => numeroHC((item.persona ?? item.ciudadano)?.hc)))
  return {
    adolescentes: datos.adolescentes.map((item) => completarResultado(item, historias)),
    familiares: datos.familiares.map((item) => completarResultado(item, historias)),
    hcf: integrantesHistorias(historias).filter((item) =>
      !hcis.has(numeroHC(item.numeroHCI)) && !identidades.has(`${String(item.DNI).trim()}:${item.sexo}`)),
  }
}

/** Incluye la salud que llegó después de confirmar, conservando todos los campos editados. */
export function completarRevisiones(revisiones: Revisiones, historias: HistoriasConsultadas): Revisiones {
  return Object.fromEntries(Object.entries(revisiones).map(([id, revision]) => [id, {
    ...revision,
    persona: revision.persona ? aplicarSalud(revision.persona, revision.persona.dni, revision.persona.sexo, historias) : null,
    familiares: revision.familiares.map((familiar) => ({ ...familiar, persona: familiar.persona
      ? aplicarSalud(familiar.persona, familiar.persona.dni, familiar.persona.sexo, historias) : null })),
  }]))
}

function familiarInput(revision: FamiliarRevision): FamiliarValidacionInput {
  const { persona, original } = revision
  if (revision.estado !== "confirmado" || !persona) {
    throw new Error("Confirmá los datos de todos los familiares antes de aceptar la solicitud.")
  }
  return {
    ...(original ? { id: original.id } : {}),
    ...familiarValidacionInput(persona),
  }
}

export function crearPayloadValidacion(
  solicitud: SolicitudCrud, revisiones: Revisiones, descripcion: string,
): SolicitudValidacionInput {
  return {
    descripcion_extra: descripcion.trim(),
    adolescentes: solicitud.adolescentes.map((adolescente) => {
      const revision = revisiones[adolescente.id]
      if (revision.estado !== "confirmado" || !revision.persona) {
        throw new Error("Confirmá los datos de todos los adolescentes antes de aceptar la solicitud.")
      }
      const familiares = revision.familiares.map(familiarInput)
      const identidades = familiares.map(({ persona }) => `${persona.dni}-${persona.sexo}`)
      if (new Set(identidades).size !== familiares.length) {
        throw new Error(`Hay un familiar repetido para ${adolescente.nombre} ${adolescente.apellido}.`)
      }
      const legajo = revision.legajoRegistrado ? null : revision.persona.legajo
      if (legajo && Object.values(legajo).some((numero) => numero !== null && (!Number.isInteger(numero) || numero < 1))) {
        throw new Error("Los números de legajo y carpeta deben ser enteros mayores a cero.")
      }
      // Los números de un legajo ya registrado no se reenvían como un legajo externo nuevo.
      return { id: adolescente.id, persona: personaValidacionInput(revision.persona), familiares, legajo }
    }),
  }
}

export function saludDesdeHistoria(integrante: PersonaHistoriaFamiliar) {
  return obtenerDatosSalud({
    hc: integrante.numeroHCI, hcf: integrante.hcf,
    discapacidades: integrante.flag_discapacidades,
    consumos_problematicos: integrante.flag_consumos_problematicos,
    intentos_de_suicidio: integrante.flag_intentos_de_suicidio,
    problemas_socioambientales: integrante.flag_problemas_socioambientales,
    violencias: integrante.flag_violencias,
  })
}

export function errorIdentidadHistoria(integrante: PersonaHistoriaFamiliar): string | null {
  if (!/^\d{7,9}$/.test(integrante.DNI?.trim() ?? "") ||
    !["M", "F", "X"].includes(integrante.sexo) || !integrante.nombre?.trim() || !integrante.apellido?.trim() ||
    !integrante.fechaNacimiento || !esFechaISO(integrante.fechaNacimiento)) {
    return "Los datos de identidad de este integrante están incompletos o no son válidos para agregarlo como familiar."
  }
  return null
}

/** Reutiliza el registro HCF: no consulta identidad, salud ni antecedentes. */
export function familiarDesdeHistoria(integrante: PersonaHistoriaFamiliar, vinculo: Vinculo | null): PersonaCreate {
  const error = errorIdentidadHistoria(integrante)
  if (error) throw new Error(error)
  if (!vinculo || !Number.isInteger(vinculo.id) || vinculo.id < 1) throw new Error("Seleccioná el vínculo con el adolescente.")
  const persona: PersonaCreate = {
    nombre: integrante.nombre.trim(), apellido: integrante.apellido.trim(), dni: integrante.DNI.trim(),
    sexo: integrante.sexo, fecha_nacimiento: integrante.fechaNacimiento,
    ...saludDesdeHistoria(integrante),
    vinculo, id_vinculo: vinculo.id, telefono: null, domicilio: null, legajo: null,
  }
  // Mantener la misma validación que se aplica al enviar la solicitud.
  personaValidacionInput(persona)
  return persona
}

function mismaIdentidad(datos: { dni: string | null; sexo: string | null } | null, persona: IdentidadFamiliar) {
  const dni = persona.dni?.trim()
  return Boolean(dni) && datos?.dni?.trim() === dni && datos?.sexo === persona.sexo
}

export function familiarYaAsociado(revision: AdolescenteRevision | undefined, persona: IdentidadFamiliar): boolean {
  return revision?.familiares.some((familiar) => mismaIdentidad(familiar.persona ?? familiar.original, persona)) ?? false
}

export function puedeAgregarFamiliar(adolescente: AdolescenteDestino, revision: AdolescenteRevision | undefined, persona: IdentidadFamiliar): boolean {
  return Boolean(revision) && !mismaIdentidad(adolescente, persona) && !mismaIdentidad(revision?.persona ?? null, persona)
    && !familiarYaAsociado(revision, persona)
}

export function nombreDestino(adolescente: AdolescenteDestino, revision: AdolescenteRevision | undefined): string {
  const datos = revision?.estado === "confirmado" && revision.persona ? revision.persona : adolescente
  return `${datos.nombre} ${datos.apellido}`
}
