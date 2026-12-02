import type { AuthTokens } from "./types"

const TOKENS_KEY = "tokens"
const USERNAME_KEY = "username"

export function readStoredTokens(): AuthTokens | null {
  const stored = localStorage.getItem(TOKENS_KEY)
  if (!stored) return null
  try {
    const parsed = JSON.parse(stored) as Partial<AuthTokens>
    return typeof parsed.access === "string" && typeof parsed.refresh === "string"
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

export function readStoredUsername(): string | null {
  return localStorage.getItem(USERNAME_KEY)
}

export function storeUsername(username: string): void {
  localStorage.setItem(USERNAME_KEY, username)
}

export function clearSession(): void {
  clearTokens()
  localStorage.removeItem(USERNAME_KEY)
}
