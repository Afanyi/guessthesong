import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useApiRequest } from "./useApiRequest";

global.fetch = vi.fn();

vi.mock("sonner", () => ({
    toast: {
        error: vi.fn(),
        success: vi.fn(),
    },
}));

describe("useApiRequest", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        (global.fetch as unknown as { mockClear: () => void }).mockClear();
    });

    it("initializes without errors", () => {
        const { result } = renderHook(() => useApiRequest());
        expect(result.current.apiRequest).toBeDefined();
    });

    it("makes successful API request", async () => {
        const mockResponse = { data: "test" };
        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        const { result } = renderHook(() => useApiRequest());
        let response;

        await act(async () => {
            response = await result.current.apiRequest("/test-endpoint", "GET", {});
        });

        expect(response).toEqual(mockResponse);
        expect(global.fetch).toHaveBeenCalled();
    });

    it("handles POST requests with payload", async () => {
        const mockResponse = { success: true };
        const payload = { name: "test" };

        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        const { result } = renderHook(() => useApiRequest());
        let response;

        await act(async () => {
            response = await result.current.apiRequest("/test-endpoint", "POST", {
                payload,
            });
        });

        expect(response).toEqual(mockResponse);
    });

    it("returns undefined for 201 Created", async () => {
        const json = vi.fn();
        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: true,
            status: 201,
            statusText: "Created",
            json,
        });

        const { result } = renderHook(() => useApiRequest());
        let response: unknown;

        await act(async () => {
            response = await result.current.apiRequest("/test-endpoint", "POST", {});
        });

        expect(response).toBeUndefined();
        expect(json).not.toHaveBeenCalled();
    });

    it("returns undefined for 204 No Content", async () => {
        const json = vi.fn();
        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: true,
            status: 204,
            statusText: "No Content",
            json,
        });

        const { result } = renderHook(() => useApiRequest());
        let response: unknown;

        await act(async () => {
            response = await result.current.apiRequest("/test-endpoint", "DELETE", {});
        });

        expect(response).toBeUndefined();
        expect(json).not.toHaveBeenCalled();
    });

    it("handles API errors", async () => {
        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: false,
            status: 400,
            statusText: "Bad Request",
            text: async () => "Bad request",
        });

        const { result } = renderHook(() => useApiRequest());

        await expect(
            act(async () => {
                await result.current.apiRequest("/test-endpoint", "GET", {});
            })
        ).rejects.toThrow();
    });

    it("calls setInProgress callback with true during request", async () => {
        const mockSetInProgress = vi.fn();
        const mockResponse = { data: "test" };

        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: true,
            json: async () => mockResponse,
        });

        const { result } = renderHook(() => useApiRequest());

        await act(async () => {
            await result.current.apiRequest("/test-endpoint", "GET", {
                setInProgress: mockSetInProgress,
            });
        });

        expect(mockSetInProgress).toHaveBeenCalledWith(true);
        expect(mockSetInProgress).toHaveBeenCalledWith(false);
    });

    it("calls setInProgress with false on error", async () => {
        const mockSetInProgress = vi.fn();

        (
            global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
        ).mockResolvedValueOnce({
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
            text: async () => "Internal Server Error",
        });

        const { result } = renderHook(() => useApiRequest());

        try {
            await act(async () => {
                await result.current.apiRequest("/test-endpoint", "GET", {
                    setInProgress: mockSetInProgress,
                });
            });
        } catch {
            // Expected to throw
        }

        expect(mockSetInProgress).toHaveBeenCalledWith(false);
    });

    it("handles different HTTP methods", async () => {
        const mockResponse = { data: "test" };
        const methods = ["GET", "POST", "PUT", "DELETE", "PATCH"];

        for (const method of methods) {
            (
                global.fetch as unknown as { mockResolvedValueOnce: (val: unknown) => void }
            ).mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const { result } = renderHook(() => useApiRequest());

            await act(async () => {
                await result.current.apiRequest("/test-endpoint", method as unknown as "GET", {});
            });

            expect(global.fetch).toHaveBeenCalled();
        }
    });

    it("handles network errors", async () => {
        (
            global.fetch as unknown as { mockRejectedValueOnce: (val: unknown) => void }
        ).mockRejectedValueOnce(new Error("Network error"));

        const { result } = renderHook(() => useApiRequest());

        await expect(
            act(async () => {
                await result.current.apiRequest("/test-endpoint", "GET", {});
            })
        ).rejects.toThrow("Network error");
    });
});
