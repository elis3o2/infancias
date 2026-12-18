import type { InstitucionFormData, InstitucionInput } from "./types";
import { domicilioFormToDomicilioInput } from "../Domicilio";

export function esInstitucionExistente(institucion: InstitucionInput):
    institucion is { id_institucion: number } {
        return "id_institucion" in institucion;
}


export function institucionFormEsValida(institucion: InstitucionFormData): boolean {
  if (institucion.tipo === null) return false;
  if (institucion.modo === "seleccionar") return institucion.id !== null;
  if (!institucion.nombre.trim() || !institucion.domicilio.nombre.trim()) return false;
  const domicilio = institucion.domicilio;
  if (institucion.es_rosario === true) {
    return domicilio.domicilio_validado !== null && domicilio.id_departamento !== null;
  }
  return institucion.es_rosario === false
    && domicilio.provincia !== null && domicilio.departamento !== null
    && domicilio.departamento.provincia.id === domicilio.provincia.id
    && domicilio.id_departamento === domicilio.departamento.id;
}


export function institucionFormToInstitucionInput(institucion: InstitucionFormData): InstitucionInput {
  if (institucion.tipo == null) {
    throw new Error("El tipo de institución es obligatorio");
  }

  if (institucion.modo === "seleccionar") {
    if (institucion.id == null) {
      throw new Error("Debe seleccionar una institución");
    }
    return { id_institucion: institucion.id };
  }

  if (!institucionFormEsValida(institucion)) {
    throw new Error("Completá la institución y confirmá su domicilio y ubicación.");
  }

  return {
    nombre: institucion.nombre,
    id_tipo: institucion.tipo.id,
    domicilio: domicilioFormToDomicilioInput(institucion.domicilio),
  };
}
