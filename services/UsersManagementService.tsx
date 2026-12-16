import { apiFetch } from "./api";

export async function fetchAllUsers(accessToken: string) {
    const response = await apiFetch('/users/all', {
        method: 'GET',
        accessToken
    });

    return {
        users: response?.data || [],
        message: response?.message
    };
}

export async function deleteUser(id: string, accessToken: string) {
    return await apiFetch(`/users/${id}`, {
        method: 'DELETE',
        accessToken
    });
}

export async function updateUser(id: string, user: Record<string, unknown>, accessToken: string) {
    return await apiFetch(`/users/${id}`, {
        method: 'PUT',
        accessToken,
        body: user
    });
}
