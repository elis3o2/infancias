import type { Ciudadano } from "../Consulta"
import { ListData } from "@/common/components"

type Props = {
  ciudadano: Ciudadano
}

export const CiudadanoList = ({ ciudadano }: Props) => (
  <ListData
    nombre={ciudadano.nombre}
    apellido={ciudadano.apellido}
    dni={String(ciudadano.nroDocumento)}
    sexo={ciudadano.sexo}
    fecha_nacimiento={ciudadano.fechaNacimiento}
  />
)
