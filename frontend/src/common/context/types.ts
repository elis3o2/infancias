import type { AuthTokens, GrupoUsuario, UsuarioSesion } from "@/common/session"

export type InitializeAuthData = AuthTokens & UsuarioSesion

export interface AuthContextType {
    authTokens: AuthTokens | null;
    initializeAuth: (data: InitializeAuthData) => void;

    username: string | null;
    userId: number | null;
    equipoId: number | null;
    groups: GrupoUsuario[];

    logout: () => void;
}
