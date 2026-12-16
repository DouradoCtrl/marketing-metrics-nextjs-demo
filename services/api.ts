import { signOut } from "next-auth/react";
import { handleMockApiFetch } from "./mockApi";

const API_BASE_URL = (typeof window === 'undefined' ? process.env.NEXT_API_URL : null) || process.env.NEXT_PUBLIC_API_URL;
const IS_DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

interface ApiOptions extends Omit<RequestInit, "body"> {
    accessToken?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    body?: any;
    headers?: HeadersInit & {
        Authorization?: string;
    };
}

export interface ApiResponse<T = unknown> {
    status: "success" | "error";
    message: string;
    data?: T;
    fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
    response: ApiResponse;
    status: number;

    constructor(message: string, response: ApiResponse, status: number) {
        super(message);
        this.name = 'ApiError';
        this.response = response;
        this.status = status;
    }
}

export const apiFetch = async (endpoint: string, options: ApiOptions = {}) => {
    if (IS_DEMO_MODE) {
        return handleMockApiFetch(endpoint, options);
    }

    const { accessToken, body, ...restOptions } = options;

    const baseUrl = API_BASE_URL?.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const fullUrl = `${baseUrl}${cleanEndpoint}`;

    const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...restOptions.headers,
    };

    if (accessToken) {
        (headers as Record<string, string>).Authorization = `Bearer ${accessToken}`;
    }

    const config: RequestInit = {
        ...restOptions,
        headers,
    };

    if (body) {
        config.body = JSON.stringify(body);
    }

    const response = await fetch(fullUrl, config);

    if (!response.ok) {
        const errorText = await response.text();
        let errorPayload: ApiResponse;

        try {
            errorPayload = JSON.parse(errorText);
        } catch {
            errorPayload = {
                status: "error",
                message: errorText || "Ocorreu um erro inesperado no servidor."
            };
        }

        // Se a API retornar 401 Unauthorized em requisições autenticadas (token expirado ou inválido)
        if (response.status === 401 && !endpoint.includes("/auth/login") && typeof window !== "undefined") {
            signOut({ callbackUrl: "/login" });
        }
        
        throw new ApiError(`API request failed with status ${response.status}: ${errorPayload.message}`, errorPayload, response.status);
    }

    // Caminho de sucesso
    const successText = await response.text();
    if (!successText) {
        return null;
    }

    try {
        return JSON.parse(successText);
    } catch {
        return successText;
    }
};
