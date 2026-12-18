import type { ContactoCardProps } from "../types"
import { ContactoList } from "./ContactoList"
import { TitledCard } from "@/common/components"

export const ContactoCard = ({telefono, correo}: ContactoCardProps) => {
  return (
    <TitledCard
      titulo="Datos de contacto"
      componente={
        <ContactoList 
          telefono={telefono}
          correo={correo}
        />
      }
    />
  )
}
