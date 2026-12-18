import { useMemo } from "react"
import type { PersonaCreate } from "../../types"
import { aplicarSalud } from "../HistoriaClinica/historiasClinicas"
import { useHistoriasClinicas } from "../HistoriaClinica/useHistoriasClinicas"

export function useSaludPersona(persona: PersonaCreate | null) {
  const historias = useHistoriasClinicas([persona])
  const consultada = useMemo(() => persona
    ? aplicarSalud(persona, persona.dni, persona.sexo, historias.consultas) : null,
  [persona, historias.consultas])
  return { ...historias, persona: consultada }
}
