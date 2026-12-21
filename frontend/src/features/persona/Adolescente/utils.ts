import type { AdolescenteCreate, AdolescenteInput, AdolescenteWriteInput } from "./types";
import { domicilioFormToDomicilioInput } from "@/features/domicilio";
import type { PersonaCreate } from "../Persona";

function sexoFormToSexoInput(sexo: "M" | "F" | "X" | ""): "M" | "F" | "X" {
  if (sexo === "") {
    throw new Error("El sexo es obligatorio");
  }
  return sexo;
}



export function adolescenteCreateToAdolescenteInput(adolescente: AdolescenteCreate):
  Omit<AdolescenteInput, "id_temp" | "familiares" | "referencias_instituciones_data"> {

  if (adolescente.domicilio == null) {
    throw new Error("El domicilio es obligatorio");
  }

  return {
    dni: adolescente.dni,
    sexo: sexoFormToSexoInput(adolescente.sexo),
    nombre: adolescente.nombre,
    apellido: adolescente.apellido,
    domicilio: domicilioFormToDomicilioInput(adolescente.domicilio),
    fecha_nacimiento: adolescente.fecha_nacimiento,
    escolarizado: adolescente.escolarizado,
  };
}

export function formAdolescenteWrite(
  adolescente: PersonaCreate,
  hermanos: PersonaCreate[],
  hermanos_nuevos: PersonaCreate[],
  familiares: PersonaCreate[],
  familiaresNuevos: PersonaCreate[]
): AdolescenteWriteInput {

  const formatearFecha = (fecha: string): string =>
    new Date(fecha).toISOString().split("T")[0]

  const transformarPersona = (persona: PersonaCreate): PersonaCreate => ({
    ...persona,
    fecha_nacimiento: formatearFecha(persona.fecha_nacimiento),
  })

  return {
    adolescente_validado: transformarPersona(adolescente),

    hermanos_validados: [
      ...hermanos.map(transformarPersona),
      ...hermanos_nuevos.map(transformarPersona),
    ],

    familiares_validados: [
      ...familiares.map(transformarPersona),
      ...familiaresNuevos.map(transformarPersona),
    ],
  }
}