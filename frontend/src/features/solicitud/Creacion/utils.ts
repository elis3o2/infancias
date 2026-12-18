import { esInstitucionExistente, institucionFormToInstitucionInput } from "@/features/domicilio"
import { adolescenteCreateToAdolescenteInput, dniFamiliarEsValido, familiarCreateToFamiliarInput } from "@/features/persona"
import type { AdolescenteSolicitudInput, RelacionAdolescenteInput, InstitucionSolicitudInput } from "../types"
import type { AdolescenteFormulario, ReferenciaFormulario, GrupoReferencia } from "./types"
import type { InstitucionFormData } from "@/features/domicilio/Institucion/types"

export function prepararInstitucion(institucion: InstitucionFormData): InstitucionSolicitudInput {
  const input = institucionFormToInstitucionInput(institucion)
  return esInstitucionExistente(input) ? input : { institucion: input }
}

export function errorFamiliaresSolicitud(adolescentes: AdolescenteFormulario[]): string | null {
  const familiares = adolescentes.flatMap((adolescente) => adolescente.familiares)
  if (!familiares.length) return "Agregá al menos un familiar a la solicitud."
  if (familiares.some((familiar) => !dniFamiliarEsValido(familiar.dni))) {
    return "Todos los familiares deben tener un DNI de 7 u 8 dígitos."
  }
  return null
}

export function prepararAdolescentes(adolescentes: AdolescenteFormulario[]): {
  adolescentes: AdolescenteSolicitudInput[]
  relaciones_adolescentes: RelacionAdolescenteInput[]
} {
  if (!adolescentes.length) throw new Error("Agregá al menos un adolescente.")
  const errorFamiliares = errorFamiliaresSolicitud(adolescentes)
  if (errorFamiliares) throw new Error(errorFamiliares)
  const ids = new Set<string>()
  const identidades = new Set<string>()
  const relaciones: RelacionAdolescenteInput[] = []
  const datos = adolescentes.map((adolescente, index): AdolescenteSolicitudInput => {
    const identidad = `${adolescente.datos.dni.trim()}-${adolescente.datos.sexo}`
    if (ids.has(adolescente.id_temp) || identidades.has(identidad)) {
      throw new Error("Hay adolescentes repetidos en el formulario.")
    }
    if (adolescente.familiares.some((familiar) => familiar.dni?.trim() === adolescente.datos.dni.trim() &&
        familiar.sexo === adolescente.datos.sexo)) {
      throw new Error("Un niño, niña o adolescente no puede ser su propio familiar.")
    }
    if (index > 0) {
      if (!adolescente.relacion || !ids.has(adolescente.relacion.id_temp)) {
        throw new Error("Cada niña, niño o adolescente nuevo debe tener vínculo con uno agregado anteriormente.")
      }
      relaciones.push({
        id_temp1: adolescente.id_temp,
        id_temp2: adolescente.relacion.id_temp,
        id_vinculo: adolescente.relacion.vinculo.id,
      })
    }
    ids.add(adolescente.id_temp)
    identidades.add(identidad)
    return {
      ...adolescenteCreateToAdolescenteInput(adolescente.datos),
      id_temp: adolescente.id_temp,
      familiares: adolescente.familiares.map(familiarCreateToFamiliarInput),
      referencias_instituciones_data: adolescente.referencias.map((referencia) => {
        const input = institucionFormToInstitucionInput(referencia)
        return esInstitucionExistente(input) ? { id: input.id_institucion } : { ...input, id_temp: referencia.id_temp }
      }),
    }
  })
  return { adolescentes: datos, relaciones_adolescentes: relaciones }
}

export const nombreAdolescente = (adolescente: AdolescenteFormulario) =>
  `${adolescente.datos.nombre} ${adolescente.datos.apellido}`.trim()

let siguienteId = 0
export const crearIdTemporal = () => `adolescente-${Date.now()}-${++siguienteId}`

export const claveReferencia = (referencia: ReferenciaFormulario) => referencia.modo === "seleccionar"
  ? `institucion-${referencia.id}`
  : referencia.id_temp ?? JSON.stringify([referencia.tipo?.id, referencia.nombre, referencia.domicilio])

export function agruparReferencias(adolescentes: AdolescenteFormulario[]) {
  const grupos = new Map<string, GrupoReferencia>()
  for (const adolescente of adolescentes) {
    for (const institucion of adolescente.referencias) {
      const clave = claveReferencia(institucion)
      const grupo: GrupoReferencia = grupos.get(clave) ?? { clave, institucion, adolescentes: [] }
      if (!grupo.adolescentes.includes(adolescente.id_temp)) grupo.adolescentes.push(adolescente.id_temp)
      grupos.set(clave, grupo)
    }
  }
  return [...grupos.values()]
}

export function guardarReferencia(
  adolescentes: AdolescenteFormulario[], institucion: ReferenciaFormulario,
  seleccionados: string[], anterior?: string,
): AdolescenteFormulario[] {
  if (!seleccionados.length) throw new Error("Elegí al menos un adolescente para esta institución.")
  if (seleccionados.some((id) => !adolescentes.some((item) => item.id_temp === id))) {
    throw new Error("Uno de los adolescentes seleccionados ya no está en el formulario.")
  }
  const clave = claveReferencia(institucion)
  if (clave !== anterior && agruparReferencias(adolescentes).some((item) => item.clave === clave)) {
    throw new Error("Esta institución ya está agregada. Usá Editar vínculos para cambiar sus adolescentes.")
  }
  return adolescentes.map((adolescente) => {
    const referencias = adolescente.referencias.filter((item) => claveReferencia(item) !== anterior)
    return { ...adolescente, referencias: seleccionados.includes(adolescente.id_temp)
      ? [...referencias, institucion] : referencias }
  })
}

export const quitarReferencia = (adolescentes: AdolescenteFormulario[], clave: string) =>
  adolescentes.map((adolescente) => ({ ...adolescente,
    referencias: adolescente.referencias.filter((referencia) => claveReferencia(referencia) !== clave),
  }))

