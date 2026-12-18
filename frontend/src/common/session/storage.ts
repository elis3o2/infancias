import type { AuthTokens, SesionGuardada, UsuarioSesion } from "./types"

const TOKENS_KEY = "tokens"
const USERNAME_KEY = "username"
const USER_KEY = "usuario"

function isAuthTokens(value: unknown): value is AuthTokens {
  return typeof value === "object" && value !== null
    && "access" in value && typeof value.access === "string" && value.access.length > 0
    && "refresh" in value && typeof value.refresh === "string" && value.refresh.length > 0
}

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
}

function isUsuarioSesion(value: unknown): value is UsuarioSesion {
  return typeof value === "object" && value !== null
    && "user_id" in value && isId(value.user_id)
    && "username" in value && typeof value.username === "string" && value.username.length > 0
    && "equipo_id" in value && (value.equipo_id === null || isId(value.equipo_id))
    && "groups" in value && Array.isArray(value.groups)
    && value.groups.every((group: unknown) => typeof group === "object" && group !== null
      && "id" in group && isId(group.id)
      && "name" in group && typeof group.name === "string" && group.name.length > 0)
}

export function readStoredTokens(): AuthTokens | null {
  const stored = localStorage.getItem(TOKENS_KEY)
  if (!stored) return null
  try {
    const parsed: unknown = JSON.parse(stored)
    return isAuthTokens(parsed)
      ? { access: parsed.access, refresh: parsed.refresh } : null
  } catch {
    localStorage.removeItem(TOKENS_KEY)
    return null
  }
}

export function storeTokens(tokens: AuthTokens): void {
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens))
}

export function clearTokens(): void {
  localStorage.removeItem(TOKENS_KEY)
}

export function readStoredSession(): SesionGuardada {
  try {
    const authTokens = readStoredTokens()
    const usuario: unknown = JSON.parse(localStorage.getItem(USER_KEY) ?? "null")
    if (authTokens && isUsuarioSesion(usuario)) return { authTokens, usuario }
  } catch {
    // La caché inválida o anterior al almacenamiento de permisos requiere iniciar sesión.
  }
  clearSession()
  return { authTokens: null, usuario: null }
}

export function storeSession(data: AuthTokens & UsuarioSesion): SesionGuardada {
  if (!isAuthTokens(data) || !isUsuarioSesion(data)) {
    throw new Error("La respuesta de inicio de sesión no contiene los datos del usuario y sus grupos.")
  }
  const authTokens = { access: data.access, refresh: data.refresh }
  const usuario = {
    user_id: data.user_id, username: data.username,
    equipo_id: data.equipo_id, groups: data.groups,
  }
  storeTokens(authTokens)
  localStorage.setItem(USER_KEY, JSON.stringify(usuario))
  localStorage.removeItem(USERNAME_KEY)
  return { authTokens, usuario }
}

export function clearSession(): void {
  clearTokens()
  localStorage.removeItem(USERNAME_KEY)
  localStorage.removeItem(USER_KEY)
}
