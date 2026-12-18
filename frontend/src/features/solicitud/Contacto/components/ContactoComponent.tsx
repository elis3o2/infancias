import type { ContactoComponentProps } from "../types"
import { ContactoForm } from "./ContactoForm"
import { ContactoList } from "./ContactoList"
import { ConditionalCard } from "@/common/components"

export const ContactoComponent = ({correo, setCorreo, telefono, setTelefono, finishContacto, setFinishContacto }: ContactoComponentProps) => {
  
    return (
      <ConditionalCard
        titulo="Datos de contacto de la institución"
        condicion={finishContacto}
        componenteTrue={
          <ContactoList
            correo={correo}
            telefono={telefono}
            onEditar={()=> setFinishContacto(false)}
          />
        }
        componenteFalse={
          <ContactoForm
            correo={correo}
            setCorreo={setCorreo}
            telefono={telefono}
            setTelefono={setTelefono}
            setFinishContacto={setFinishContacto}
          />
        }
      />
  );
};
