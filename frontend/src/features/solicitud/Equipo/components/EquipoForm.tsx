import type { EquipoFormProps, Equipo } from "../types"
import { useEffect, useState } from "react"
import { FormControl, InputLabel, MenuItem, Select } from "@mui/material"
import type { SelectChangeEvent } from "@mui/material"
import { getEquipos } from "../api"

export default function EquipoSelect({ equipoId, onChange }: EquipoFormProps) {

  const [equipos, setEquipos] = useState<Equipo[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const cargarEquipos = async () => {
      try {
        const data = await getEquipos()
        setEquipos(data)
      } finally {
        setCargando(false)
      }
    }

    cargarEquipos()
  }, [])

  const handleChange = (event: SelectChangeEvent<number>) => {
    onChange(Number(event.target.value))
  }

  return (
    <FormControl fullWidth disabled={cargando}>
      <InputLabel id="equipo-select-label">
        Equipo
      </InputLabel>

      <Select
        labelId="equipo-select-label"
        value={equipoId ?? ""}
        label="Equipo"
        onChange={handleChange}
      >
        {equipos.map((equipo) => (
          <MenuItem
            key={equipo.id}
            value={equipo.id}
          >
            {equipo.nombre}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
