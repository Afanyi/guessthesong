import { describe, it, expect, vi, beforeEach } from "vitest";
import { SsePool } from "./SsePool";

describe("SsePool", () => {
    let ssePool: SsePool;

    beforeEach(() => {
        ssePool = new SsePool("http://localhost:3000");
    });

    describe("spawn", () => {
        it("should create a new client with unique URL", () => {
            const client1 = ssePool.spawn();
            const client2 = ssePool.spawn();

            expect(client1.url).not.toBe(client2.url);
            expect(client1.url).toContain("/api/sse/");
            expect(client2.url).toContain("/api/sse/");
        });

        it("should return push function", () => {
            const client = ssePool.spawn();

            expect(client.push).toBeDefined();
            expect(typeof client.push).toBe("function");
        });

        it("should return finish function", () => {
            const client = ssePool.spawn();

            expect(client.finish).toBeDefined();
            expect(typeof client.finish).toBe("function");
        });
    });

    describe("register and push", () => {
        it("should push data to registered response", () => {
            const client = ssePool.spawn();
            const mockResponse = { write: vi.fn() };

            ssePool.register(client.url.split("/").pop()!, mockResponse as any);

            client.push({ message: "test" });

            expect(mockResponse.write).toHaveBeenCalledWith(
                `data: ${JSON.stringify({ message: "test" })}\n\n`
            );
        });

        it("should not push data to unregistered client", () => {
            const client = ssePool.spawn();
            const mockResponse = { write: vi.fn() };

            client.push({ message: "test" });

            expect(mockResponse.write).not.toHaveBeenCalled();
        });

        it("should not push data after client is finished", () => {
            const client = ssePool.spawn();
            const mockResponse = { write: vi.fn(), end: vi.fn() };
            const clientId = client.url.split("/").pop()!;

            ssePool.register(clientId, mockResponse as any);
            client.finish();
            client.push({ message: "test" });

            expect(mockResponse.write).not.toHaveBeenCalled();
        });
    });

    describe("finish", () => {
        it("should end response when finishing", () => {
            const client = ssePool.spawn();
            const mockResponse = { write: vi.fn(), end: vi.fn() };
            const clientId = client.url.split("/").pop()!;

            ssePool.register(clientId, mockResponse as any);
            client.finish();

            expect(mockResponse.end).toHaveBeenCalled();
        });

        it("should not call end twice on finish", () => {
            const client = ssePool.spawn();
            const mockResponse = { write: vi.fn(), end: vi.fn() };
            const clientId = client.url.split("/").pop()!;

            ssePool.register(clientId, mockResponse as any);
            client.finish();
            client.finish();

            expect(mockResponse.end).toHaveBeenCalledTimes(1);
        });
    });

    describe("unregister", () => {
        it("should unregister client and end response", () => {
            const client = ssePool.spawn();
            const mockResponse = { write: vi.fn(), end: vi.fn() };
            const clientId = client.url.split("/").pop()!;

            ssePool.register(clientId, mockResponse as any);
            ssePool.unregister(clientId);

            expect(mockResponse.end).toHaveBeenCalled();
        });

        it("should not throw when unregistering non-existent client", () => {
            expect(() => {
                ssePool.unregister("non-existent-id");
            }).not.toThrow();
        });

        it("should not call end twice on unregister", () => {
            const mockResponse = { write: vi.fn(), end: vi.fn() };
            const clientId = "test-client-id";

            ssePool.register(clientId, mockResponse as any);
            ssePool.unregister(clientId);
            ssePool.unregister(clientId);

            expect(mockResponse.end).toHaveBeenCalledTimes(1);
        });
    });
});
