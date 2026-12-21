import type { SolicitudComponentProps } from "../types"
import { SolicitudForm } from "./SolicitudForm"
import { SolicitudCard } from "./SolicitudCard"
import { ConditionalCard } from "@/common/components"

export const SolicitudComponent = ({  motivoSeleccionado, setMotivoSeleccionado, descripcion, setDescripcion,
                                            finishSolicitudSection, setFinishSolicitudSection }: SolicitudComponentProps) => {

  return (
    <ConditionalCard
      condicion={finishSolicitudSection && motivoSeleccionado != null}
      titulo="Descripción"
      componenteTrue={
        motivoSeleccionado ? (
          <SolicitudCard
            motivo={motivoSeleccionado}
            descripcion={descripcion}
            onEditar={() => setFinishSolicitudSection(false)}
          />
        ) : null
      }
      componenteFalse={
        <SolicitudForm
          motivoSeleccionado={motivoSeleccionado}
          setMotivoSeleccionado={setMotivoSeleccionado}
          descripcion={descripcion}
          setDescripcion={setDescripcion}
          setFinishSolicitudSection={setFinishSolicitudSection}
        />
      }
    />
  )
}
