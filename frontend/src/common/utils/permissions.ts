import type { GrupoUsuario } from "@/common/session"

export const hasGroup = (groups: readonly GrupoUsuario[] | null | undefined, name: string): boolean =>
  groups?.some((group) => group.name === name) ?? false

export const hasEntrada = (groups?: readonly GrupoUsuario[] | null): boolean => hasGroup(groups, "entrada")

export const hasAdmision = (groups?: readonly GrupoUsuario[] | null): boolean => hasGroup(groups, "admision")
