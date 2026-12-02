import { http } from "@/common/api"
import type { AuthTokens } from "@/common/session"

export const loginUser = (username: string, password: string): Promise<AuthTokens> =>
	http.post(`token/`, { username, password }).then(res => res.data);
