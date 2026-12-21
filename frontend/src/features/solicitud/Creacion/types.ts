import type { InstitucionFormData } from "@/features/domicilio/Institucion/types"
import type { DomicilioFormData } from "@/features/domicilio/Domicilio/types"
import type { AdolescenteCreate } from "@/features/persona/Adolescente/types"
import type { FamiliarCreate } from "@/features/persona/Familiar/types"
import type { Vinculo } from "@/features/persona/Vinculo/types"
import type { Setter } from "@/common/types"

export type ReferenciaFormulario = InstitucionFormData & { id_temp?: string }

export type GrupoReferencia = { clave: string; institucion: ReferenciaFormulario; adolescentes: string[] }

export type AdolescenteFormulario = {
  id_temp: string
  datos: AdolescenteCreate
  referencias: ReferenciaFormulario[]
  familiares: FamiliarCreate[]
  relacion: { id_temp: string; vinculo: Vinculo } | null
}

export type AdolescenteComponentProps = {
  actual?: AdolescenteFormulario
  anteriores: AdolescenteFormulario[]
  domicilios: DomicilioFormData[]
  setDomicilios: Setter<DomicilioFormData[]>
  onGuardar: (adolescente: AdolescenteFormulario) => void
  onCancelar: () => void
}

export type AdolescentesSectionProps = {
  adolescentes: AdolescenteFormulario[]
  setAdolescentes: Setter<AdolescenteFormulario[]>
  editor: string | null
  setEditor: Setter<string | null>
  domicilios: DomicilioFormData[]
  setDomicilios: Setter<DomicilioFormData[]>
}

export type FamiliaresSectionProps = {
  adolescentes: AdolescenteFormulario[]
  setAdolescentes: Setter<AdolescenteFormulario[]>
  editando: boolean
  setEditando: Setter<boolean>
  domicilios: DomicilioFormData[]
}

export type ReferenciasEditorProps = {
  adolescentes: AdolescenteFormulario[]
  actual?: { institucion: ReferenciaFormulario; adolescentes: string[] }
  onGuardar: (institucion: ReferenciaFormulario, seleccionados: string[]) => void
  onCancelar: () => void
}

export type ReferenciasSectionProps = {
  adolescentes: AdolescenteFormulario[]
  setAdolescentes: Setter<AdolescenteFormulario[]>
  editor: string | null
  setEditor: Setter<string | null>
}

export type RelacionAdolescenteFormProps = {
  adolescentes: AdolescenteFormulario[]
  relacion: AdolescenteFormulario["relacion"]
  onChange: (relacion: AdolescenteFormulario["relacion"]) => void
}
