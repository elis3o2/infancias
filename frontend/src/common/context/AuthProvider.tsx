import { useState } from "react"
import type { ReactNode } from "react"
import { AuthContext } from "./AuthContext"
import type { InitializeAuthData } from "./types"
import { readStoredTokens, readStoredUsername, storeTokens, storeUsername, clearSession, type AuthTokens } from "@/common/session"

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authTokens, setAuthTokens] = useState<AuthTokens | null>(readStoredTokens)
  const [username, setUsername] = useState<string | null>(readStoredUsername)

  const initializeAuth = (data: InitializeAuthData) => {
    const tokens: AuthTokens = { access: data.access, refresh: data.refresh }
    setAuthTokens(tokens)
    storeTokens(tokens)

    if (data.username) {
      setUsername(data.username)
      storeUsername(data.username)
    }
  }

  const logout = () => {
    setAuthTokens(null)
    setUsername(null)
    clearSession()
  }

  return (
    <AuthContext.Provider value={{ authTokens, initializeAuth, username, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
