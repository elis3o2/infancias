import type { ContactoListProps } from "../types"
import { ListData } from "@/common/components"

export const ContactoList = ({ correo, telefono, onEditar }: ContactoListProps) => {
  return (

        <ListData
          correo={correo}
          telefono={telefono}
          onEditar={onEditar}
          texto="Editar"
        />
  )
}
