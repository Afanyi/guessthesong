import { useCallback } from "react";
import { toast } from "sonner";

// Use relative /api so Vite dev proxy (or same-origin) handles routing in any environment
const API_BASE_URL = "/api";

export function useApiRequest() {
    async function apiRequest<TRequest, TResponse>(
        path: string,
        method: "GET" | "POST" | "PUT" | "DELETE",
        {
            payload,
            setInProgress,
        }: { payload?: TRequest; setInProgress?: (_: boolean) => void } = {}
    ): Promise<TResponse> {
        const url = `${API_BASE_URL}${path}`;

        try {
            const accessToken = localStorage.getItem("accessToken");
            const options: RequestInit = {
                method,
                headers: {
                    "Content-Type": "application/json",
                    ...(accessToken ? { Authorization: `Bearer ${JSON.parse(accessToken)}` } : {}),
                },
            };

            if (payload) {
                options.body = JSON.stringify(payload);
            }

            if (setInProgress) setInProgress(true);
            const response = await fetch(url, options);
            if (setInProgress) setInProgress(false);

            if (!response.ok) {
                console.error(
                    `API request failed: ${method} ${path}`,
                    `Status: ${response.status}`,
                    `Message: ${response.statusText}`
                );
                toast.error("API Error", {
                    description: await response.text(),
                });
                throw new Error(`${method} ${path} failed with status ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            if (setInProgress) setInProgress(false);
            console.error(`API request error: ${method} ${path}`, error);
            throw error;
        }
    }

    return { apiRequest: useCallback(apiRequest, []) };
}
