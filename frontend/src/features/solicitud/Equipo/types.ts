export type EquipoFormProps = {
  equipoId: number | null
  onChange: (equipoId: number) => void
}

export type Equipo = {
    id: number
    nombre: string
}
