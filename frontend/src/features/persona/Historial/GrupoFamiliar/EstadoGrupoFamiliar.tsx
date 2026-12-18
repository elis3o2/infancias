import { Alert, Button } from "@mui/material"
import { EstadoHistoriasClinicas } from "../../Salud"

type Props = {
  cargandoIdentidad: boolean
  errorIdentidad: boolean
  reintentarIdentidad: () => void
  historias: { cargando: boolean; error: boolean; reintentar: () => void }
}

export function EstadoGrupoFamiliar({ cargandoIdentidad, errorIdentidad, reintentarIdentidad, historias }: Props) {
  return (
    <>
      {cargandoIdentidad && <Alert severity="info">Consultando los datos de salud y la historia familiar del niño…</Alert>}
      {errorIdentidad && (
        <Alert severity="warning" action={<Button onClick={reintentarIdentidad}>Reintentar</Button>}>
          No se pudo consultar la historia familiar externa. Los familiares registrados siguen disponibles.
        </Alert>
      )}
      <EstadoHistoriasClinicas {...historias} />
    </>
  )
}
