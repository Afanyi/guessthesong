import { useCallback } from "react";
import { toast } from "sonner";

const API_BASE_URL = "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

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
      const options: RequestInit = {
        method,
        headers: { "Content-Type": "application/json" },
      };

      if (payload) {
        options.body = JSON.stringify(payload);
      }

      if (setInProgress) setInProgress(true);
      const response = await fetch(url, options);
      if (setInProgress) setInProgress(false);

      if (!response.ok) {
        let errorMessage = response.statusText;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          // If response is not JSON, use statusText
        }

        console.error(
          `API request failed: ${method} ${path}`,
          `Status: ${response.status}`,
          `Message: ${errorMessage}`
        );
        throw new ApiError(errorMessage, response.status);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      console.error(`API request error: ${method} ${path}`, error);
      throw error;
    }
  }

  return { apiRequest: useCallback(apiRequest, []) };
}
