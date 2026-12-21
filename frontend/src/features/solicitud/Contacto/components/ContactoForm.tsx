import type { ContactoFormProps } from "../types"
import { FormGrid } from "@/common/components"
import { useState } from "react"
import { TelefonoComponent, CorreoForm, correoEsValido } from "@/features/persona"
import { Box, Button } from "@mui/material"

export const ContactoForm = ({telefono, setTelefono, correo, setCorreo, setFinishContacto}: ContactoFormProps) => {
  const [correoValido, setCorreoValido] = useState(correoEsValido(correo))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2}}>
      <FormGrid>
        <TelefonoComponent telefono={telefono} setTelefono={setTelefono} />
        <CorreoForm correo={correo} setCorreo={setCorreo} onValidChange={setCorreoValido} />
      </FormGrid>

      <Button
        variant="contained"
        onClick={() => setFinishContacto(true)}
        disabled={!correoValido || telefono.length !== 10}
        fullWidth
      >
        Guardar
      </Button>
    </Box>
  )
}
