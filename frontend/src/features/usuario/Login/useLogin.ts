import { useState, useContext } from "react"
import type { FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "@/common/context"
import { loginUser } from "./api"

export function useLogin() {
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [alertOpen, setAlertOpen] = useState<boolean>(false);
    const navigate = useNavigate();
    const { initializeAuth } = useContext(AuthContext);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
        try {
            const data = await loginUser(username, password);
            initializeAuth({ ...data, username });
            navigate('/buscar');
        } catch {
            setAlertOpen(true);
        }
    };

    return { username, setUsername, password, setPassword, alertOpen, handleSubmit }
}
