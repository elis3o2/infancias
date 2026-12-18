import type { DomicilioFormData, DomicilioInput, Domicilio } from "./types";

export function domicilioFormToDomicilioInput(domicilio: DomicilioFormData): DomicilioInput {
  if (domicilio.id_departamento == null) {
    throw new Error("El departamento es obligatorio");
  }

  return {
    nombre: domicilio.nombre,
    id_departamento: domicilio.id_departamento,
    observaciones: domicilio.observaciones,
    domicilio_validado: domicilio.domicilio_validado,
  };
}

export function domicilioToFormData ( domicilio: Domicilio | null): DomicilioFormData | null {
    if (!domicilio) {
        return null
    }

    return {
        nombre: domicilio.nombre,
        observaciones: domicilio.observaciones,
        id_departamento: domicilio.departamento?.id ?? null,
        domicilio_validado: null,
    }
}

export function editarDomicilioManual(domicilio: DomicilioFormData | null, cambios: Partial<DomicilioFormData>): DomicilioFormData {
    const anterior: DomicilioFormData = domicilio ?? {
        nombre: "", observaciones: null, id_departamento: null, domicilio_validado: null,
    }
    const siguiente = { ...anterior, ...cambios }
    if (siguiente.nombre !== anterior.nombre || siguiente.id_departamento !== anterior.id_departamento) {
        siguiente.domicilio_validado = null
    }
    return siguiente
}
