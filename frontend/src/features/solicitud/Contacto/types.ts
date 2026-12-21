import type { Setter } from "@/common/types"

export type ContactoCardProps = {
  telefono: string
  correo: string
}

export type ContactoComponentProps = {
    correo: string
    setCorreo: Setter<string>
    telefono: string
    setTelefono: Setter<string>
    finishContacto: boolean
    setFinishContacto: Setter<boolean>
}

export type ContactoFormProps = {
  telefono: string
  setTelefono: Setter<string>
  correo: string
  setCorreo: Setter<string>
  setFinishContacto: Setter<boolean>
}

export type ContactoListProps = {
  correo: string
  telefono: string
  onEditar?: () => void
}
