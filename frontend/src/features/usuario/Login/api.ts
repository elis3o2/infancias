import { http } from "@/common/api"
import type { InitializeAuthData } from "@/common/context/types"

export const loginUser = (username: string, password: string): Promise<InitializeAuthData> =>
	http.post(`token/`, { username, password }).then(res => res.data);
