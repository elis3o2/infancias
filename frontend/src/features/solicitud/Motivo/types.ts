import type { Setter } from "@/common/types"

export type MotivoSolicitud = {
  id: number
  nombre: string
}

export type DescripcionCardProps = {
  nombre: string
  texto: string
}

export type MotivoFormProps = {
    motivoSeleccionado: MotivoSolicitud | null
    setMotivoSeleccionado: Setter<MotivoSolicitud | null>
}

export type SolicitudCardProps = {
  motivo: MotivoSolicitud;
  descripcion: string;
  onEditar?: () => void;
};

export type SolicitudComponentProps = {
    motivoSeleccionado: MotivoSolicitud | null
    setMotivoSeleccionado: Setter<MotivoSolicitud | null>
    descripcion: string
    setDescripcion: Setter<string>
    finishSolicitudSection: boolean
    setFinishSolicitudSection: Setter<boolean>
}

export type SolicitudFormProps = {
  motivoSeleccionado: MotivoSolicitud | null 
  setMotivoSeleccionado: Setter<MotivoSolicitud | null>
  descripcion: string
  setDescripcion: Setter<string>
  setFinishSolicitudSection: Setter<boolean>
}
