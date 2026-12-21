import type { AdolescenteComponentProps } from "../types"
import { useState } from "react"
import { Divider, Stack } from "@mui/material"
import { AdolescenteInicial, AdolescenteForm } from "@/features/persona"
import type { AdolescenteCreate } from "@/features/persona/Adolescente/types"
import { RelacionAdolescenteForm } from "./RelacionAdolescenteForm"
import { crearIdTemporal } from "../utils"

export function AdolescenteComponent({ actual, anteriores, domicilios, setDomicilios, onGuardar, onCancelar }: AdolescenteComponentProps) {
  const [datos, setDatos] = useState<AdolescenteCreate>(actual?.datos ?? AdolescenteInicial)
  const [relacion, setRelacion] = useState(actual?.relacion ?? null)
  const puedeCargar =  !anteriores.length || relacion !== null

  return (
    <AdolescenteForm
      adolescente={datos}
      setAdolescente={setDatos}
      domicilios={domicilios}
      setDomicilios={setDomicilios}
      onCancelar={onCancelar}
      puedeCargar={puedeCargar}
      textoGuardar={actual ? "Guardar cambios del niña, niño o adolescente" : "Agregar niña, niño o adolescente"}
      onCargar={() => onGuardar({
        id_temp: actual?.id_temp ?? crearIdTemporal(), datos, referencias: actual?.referencias ?? [],
        familiares: actual?.familiares ?? [], relacion,
    })}>
    <Divider />
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      {anteriores.length > 0 && <RelacionAdolescenteForm adolescentes={anteriores}
        relacion={relacion} onChange={setRelacion} />}
    </Stack>
  </AdolescenteForm>
  )
}
