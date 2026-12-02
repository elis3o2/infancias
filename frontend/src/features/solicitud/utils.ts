import { getApiErrorMessage } from "@/common/utils"

const colecciones: Record<string, string> = {
  adolescentes: "Adolescente",
  familiares: "Familiar",
  relaciones_adolescentes: "Vínculo entre adolescentes",
  referencias_instituciones_data: "Institución de referencia",
}

const campos: Record<string, string> = {
  dni: "DNI", sexo: "Sexo", nombre: "Nombre", apellido: "Apellido",
  fecha_nacimiento: "Fecha de nacimiento", domicilio: "Domicilio",
  id_departamento: "Departamento", institucion: "Institución",
  id_institucion: "Institución", id_tipo: "Tipo de institución",
  id_vinculo: "Vínculo", vinculo: "Vínculo", salud: "Salud", legajo: "Legajo",
}

export function getSolicitudErrorMessage(error: unknown, fallback: string): string {
  return getApiErrorMessage(error, fallback, { colecciones, campos })
}
