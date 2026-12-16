import { apiFetch } from "@/services/api";

export async function login(email: string, password: string) {
    return await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password }
    });
}

export async function register(user: Record<string, unknown>, accessToken: string) {
    return await apiFetch('/auth/register', {
        method: 'POST',
        accessToken,
        body: user
    });
}