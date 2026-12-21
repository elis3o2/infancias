import { useId } from "react"
import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Stack, TextField } from "@mui/material"
import { FormGrid } from "@/common/components"
import type { Setter } from "@/common/types"
import { DepartamentoComponent, ProvinciaComponent } from "../../Ubicacion"
import { DomicilioForm } from "../../Domicilio/components/DomicilioForm"
import { DomicilioView } from "../../Domicilio/components/DomicilioView"
import type { DomicilioFormData } from "../../Domicilio"
import { InstitucionInicial, type InstitucionFormData } from "../types"

type Props = {
  institucion: InstitucionFormData
  setInstitucion: Setter<InstitucionFormData>
}

export const InstitucionCargaForm = ({ institucion, setInstitucion }: Props) => {
  const preguntaId = useId()
  const cambiarUbicacion = (esRosario: boolean) => {
    setInstitucion((prev) => ({
      ...prev, es_rosario: esRosario, domicilio: { ...InstitucionInicial.domicilio },
    }))
  }
  const guardarDomicilio = (domicilio: DomicilioFormData) => {
    setInstitucion((prev) => ({ ...prev, domicilio: { ...domicilio, provincia: null, departamento: null } }))
  }

  return (
    <Stack spacing={2}>
      <TextField label="Nombre" value={institucion.nombre} fullWidth
        onChange={(event) => setInstitucion((prev) => ({ ...prev, nombre: event.target.value }))} />
      <FormControl required>
        <FormLabel id={preguntaId}>¿La institución es de Rosario?</FormLabel>
        <RadioGroup row aria-labelledby={preguntaId}
          value={institucion.es_rosario === null ? "" : institucion.es_rosario ? "si" : "no"}
          onChange={(_, valor) => cambiarUbicacion(valor === "si")}>
          <FormControlLabel value="si" control={<Radio />} label="Sí" />
          <FormControlLabel value="no" control={<Radio />} label="No" />
        </RadioGroup>
      </FormControl>

      {institucion.es_rosario === true && (
        institucion.domicilio.domicilio_validado ? (
          <DomicilioView domicilio={institucion.domicilio.nombre} observaciones={institucion.domicilio.observaciones}
            onEditar={() => cambiarUbicacion(true)} />
        ) : <DomicilioForm onGuardar={guardarDomicilio} />
      )}

      {institucion.es_rosario === false && (
        <FormGrid>
          <TextField label="Domicilio" value={institucion.domicilio.nombre} fullWidth
            onChange={(event) => setInstitucion((prev) => ({
              ...prev, domicilio: { ...prev.domicilio, nombre: event.target.value },
            }))} />
          <ProvinciaComponent provincia={institucion.domicilio.provincia}
            setProvincia={(provincia) => setInstitucion((prev) => ({
              ...prev, domicilio: { ...prev.domicilio, provincia, departamento: null, id_departamento: null },
            }))} />
          <DepartamentoComponent departamento={institucion.domicilio.departamento}
            setDepartamento={(departamento) => setInstitucion((prev) => ({
              ...prev, domicilio: { ...prev.domicilio, departamento, id_departamento: departamento?.id ?? null },
            }))}
            id_provincia={institucion.domicilio.provincia?.id ?? null}
            disabled={institucion.domicilio.provincia === null} />
        </FormGrid>
      )}
    </Stack>
  )
}
