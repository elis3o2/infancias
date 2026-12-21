import type { PersonaCreate } from "./types"
import type { Ciudadano, PersonaResp } from "../Consulta"
import { obtenerDatosSalud } from "../Salud"

export function ciudadanoToPersona(ciudadano: Ciudadano): PersonaCreate {
  return{
    ...obtenerDatosSalud(ciudadano),
    dni: String(ciudadano.nroDocumento),
    sexo: ciudadano.sexo,
    nombre: ciudadano.nombre,
    apellido: ciudadano.apellido,
    fecha_nacimiento: ciudadano.fechaNacimiento,
    telefono: null,
    vinculo: null,
    domicilio: null,
    legajo: null
  }
}

export function personaRegistradaAFormulario(persona: PersonaResp): PersonaCreate {
  return {
    ...obtenerDatosSalud(persona),
    nombre: persona.nombre, apellido: persona.apellido, dni: persona.dni,
    sexo: persona.sexo, fecha_nacimiento: persona.fecha_nacimiento,
    telefono: null, domicilio: null, vinculo: null,
    legajo: persona.legajo !== null || persona.carpeta !== null
      ? { id_insert: persona.legajo, carpeta_id: persona.carpeta } : null,
  }
}