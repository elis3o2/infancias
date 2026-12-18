export type ComentarioFormularioProps = {
  inicial?: string
  onGuardar: (texto: string) => Promise<void>
  onCancelar?: () => void
}

export type ComentarioItemProps = {
  comentario: SolicitudComentario
  habilitado: boolean
  onEditar: (id: number, texto: string) => Promise<void>
}

export type ComentariosSolicitudProps = {
  solicitudId: number
  iniciales: SolicitudComentario[]
  puedeComentar: boolean
}

export type SolicitudComentario = {
  id: number
  comentario: string
  fecha_hora_creacion: string
  fecha_hora_ultmod: string
  usuario: number
  usuario_nombre: string
}
