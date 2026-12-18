import type { Setter } from "@/common/types"

export type Archivo = {
  id: number
  nombre: string
  tipo_mime: string
  contenido: File
}

export type ArchivoSimple = {
  id: number
  nombre: string
  tipo_mime: string
}

export type ArchivoPendiente = {
  id: string
  file: File
}

export type ArchivoComponentProps = {
  archivos: Archivo[]
  setArchivos: Setter<Archivo[]>
}

export type ArchivoFormProps = {
  archivos: Archivo[]
  setArchivos: Setter<Archivo[]>
}

export type ArchivoViewProps = {
  archivos: Archivo[]
  onRemove: (id: number) => void
}

export type ArchivoVistaCardProps = {
  archivos: ArchivoSimple[]
}
