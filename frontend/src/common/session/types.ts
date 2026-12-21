export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface GrupoUsuario {
    id: number;
    name: string;
}

export interface UsuarioSesion {
    user_id: number;
    username: string;
    equipo_id: number | null;
    groups: GrupoUsuario[];
}

export interface SesionGuardada {
    authTokens: AuthTokens | null;
    usuario: UsuarioSesion | null;
}
