import { FormGrid } from "@/common/components"
import { useEffect } from "react"
import { TextField } from "@mui/material"
import { DepartamentoComponent } from "../Ubicacion"
import { ProvinciaComponent } from "../Ubicacion"
import type { Departamento, Provincia, InstitucionFormData } from "../types"
import type { Setter } from "@/common/types"

type Props = {
  institucion: InstitucionFormData
  setInstitucion: Setter<InstitucionFormData>
  onValidChange: (esValido: boolean) => void
}

export const InstitucionCargaForm = ({ institucion, setInstitucion, onValidChange }: Props) => {
  
    const esValido =
    institucion.nombre.trim() !== "" &&
    institucion.domicilio.nombre.trim() !== "" &&
    institucion.tipo != null &&
    institucion.domicilio.departamento != null &&
    institucion.domicilio.provincia != null

  useEffect(() => {
    onValidChange(esValido)
  }, [esValido, onValidChange])

  const setNombre = (nombre: string) => {
    setInstitucion((prev) => ({ ...prev, nombre }))
  }

  const setDomicilioNombre = (nombre: string) => {
        setInstitucion((prev) => ({
        ...prev,
        domicilio: { ...prev.domicilio, nombre },
        }))
    }

    const setProvincia = (provincia: Provincia | null ) => {
        setInstitucion((prev) => ({
        ...prev,
        domicilio: { ...prev.domicilio, provincia, departamento: null },
        }))
    }

    const setDepartamento = (departamento: Departamento | null) => {
        setInstitucion((prev) => ({
            ...prev,
            domicilio: { ...prev.domicilio, departamento },
        }))
    }

    return (
    <FormGrid>
      <TextField
        label="Nombre"
        value={institucion.nombre}
        onChange={(e) => setNombre(e.target.value)}
        fullWidth
      />
      <TextField
        label="Domicilio"
        value={institucion.domicilio.nombre}
        onChange={(e) => setDomicilioNombre(e.target.value)}
        fullWidth
      />
      <ProvinciaComponent
        provincia={institucion.domicilio.provincia}
        setProvincia={setProvincia}
      />
      <DepartamentoComponent
        departamento={institucion.domicilio.departamento}
        setDepartamento={setDepartamento}
        id_provincia={institucion.domicilio.provincia ? institucion.domicilio.provincia.id : null}
        disabled={institucion.domicilio.provincia == null}
      />
    </FormGrid>
  )
}
