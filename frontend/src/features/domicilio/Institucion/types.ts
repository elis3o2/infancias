import type { Domicilio, DomicilioInput,  DomicilioFormData, Provincia, Departamento } from "../Domicilio"

export type TipoInstitucion = {
    id: number,
    nombre: string
}


export type Institucion = {
    id: number,
    tipo: TipoInstitucion,
    domicilio: Domicilio,
    nombre: string
}


export type InstitucionInput = {
    nombre: string
    id_tipo: number,
    domicilio: DomicilioInput
} | {id_institucion: number}

export type InstitucionFormData = {
    id: number | null 
    nombre: string
    tipo: TipoInstitucion | null
    es_rosario: boolean | null
    domicilio: DomicilioFormData & {
        provincia: Provincia | null
        departamento: Departamento | null
    }
    modo: "seleccionar" | "cargar"
}

export const InstitucionInicial : InstitucionFormData = {
    id: null,
    nombre: "",
    tipo: null,
    es_rosario: null,
    domicilio: {
        nombre: "", provincia: null, departamento: null,
        id_departamento: null, domicilio_validado: null, observaciones: null,
    },
    modo: "seleccionar"
}

export type Referencia = {
    id?: number,
    nombre: string
    telefono: string
    domicilio: Domicilio
}


export type ReferenciaInstitucionInput =
  | { id: number }
  | (Exclude<InstitucionInput, { id_institucion: number }> & { id_temp?: string })
