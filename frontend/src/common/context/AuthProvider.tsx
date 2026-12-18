import { useState } from "react"
import type { ReactNode } from "react"
import { AuthContext } from "./AuthContext"
import type { InitializeAuthData } from "./types"
import { readStoredSession, storeSession, clearSession } from "@/common/session"

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [{ authTokens, usuario }, setSession] = useState(readStoredSession)

  const initializeAuth = (data: InitializeAuthData) => {
    setSession(storeSession(data))
  }

  const logout = () => {
    clearSession()
    setSession({ authTokens: null, usuario: null })
  }

  return (
    <AuthContext.Provider value={{
      authTokens, initializeAuth, logout,
      username: usuario?.username ?? null,
      userId: usuario?.user_id ?? null,
      equipoId: usuario?.equipo_id ?? null,
      groups: usuario?.groups ?? [],
    }}>
      {children}
    </AuthContext.Provider>
  )
}
