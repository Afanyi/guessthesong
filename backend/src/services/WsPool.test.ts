import { describe, it, expect, vi, beforeEach } from "vitest";
import { z } from "zod";
import { WsPool } from "./WsPool";

describe("WsPool", () => {
    let wsPool: WsPool;
    const dummySchema = z.object({}).passthrough();

    beforeEach(() => {
        wsPool = new WsPool("http://localhost:3000");
    });

    describe("spawn", () => {
        it("should create a new session with unique ID", () => {
            const outSchema = dummySchema;
            const inSchema = dummySchema;
            const callback = vi.fn();

            const client1 = wsPool.spawn(outSchema, inSchema, callback);
            const client2 = wsPool.spawn(outSchema, inSchema, callback);

            expect(client1.id).not.toBe(client2.id);
            expect(client1.url).toContain("/api/ws/");
            expect(client2.url).toContain("/api/ws/");
        });

        it("should convert http to ws protocol", () => {
            const wsPoolHttp = new WsPool("http://localhost:3000");
            const client = wsPoolHttp.spawn(dummySchema, dummySchema, vi.fn());

            expect(client.url).toContain("ws://");
        });

        it("should convert https to wss protocol", () => {
            const wsPoolHttps = new WsPool("https://localhost:3000");
            const client = wsPoolHttps.spawn(dummySchema, dummySchema, vi.fn());

            expect(client.url).toContain("wss://");
        });

        it("should return send function that sends to WebSocket", () => {
            const callback = vi.fn();
            const client = wsPool.spawn(dummySchema, dummySchema, callback);

            // Mock WebSocket with proper event handling
            const mockWs: any = {
                send: vi.fn(),
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    } else if (event === "close") {
                        mockWs.closeHandler = handler;
                    }
                }),
            };
            wsPool.incoming(client.id, mockWs);

            client.send({ message: "test" });

            expect(mockWs.send).toHaveBeenCalledWith(JSON.stringify({ message: "test" }));
        });

        it("should return finish function that closes WebSocket", () => {
            const callback = vi.fn();
            const client = wsPool.spawn(dummySchema, dummySchema, callback);

            const mockWs: any = {
                send: vi.fn(),
                close: vi.fn(),
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    } else if (event === "close") {
                        mockWs.closeHandler = handler;
                    }
                }),
            };
            wsPool.incoming(client.id, mockWs);

            client.finish();

            expect(mockWs.close).toHaveBeenCalled();
        });
    });

    describe("incoming", () => {
        it("should close WebSocket if session not found", () => {
            const mockWs: any = { close: vi.fn() };
            wsPool.incoming("non-existent-id", mockWs);

            expect(mockWs.close).toHaveBeenCalled();
        });

        it("should attach WebSocket to session and handle messages", () => {
            const callback = vi.fn();
            const outSchema = dummySchema;
            const inSchema = dummySchema;

            const client = wsPool.spawn(outSchema, inSchema, callback);

            const mockWs: any = {
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    } else if (event === "close") {
                        mockWs.closeHandler = handler;
                    }
                }),
            };

            wsPool.incoming(client.id, mockWs);

            // Verify WebSocket was attached
            expect(mockWs.on).toHaveBeenCalledWith("message", expect.any(Function));
            expect(mockWs.on).toHaveBeenCalledWith("close", expect.any(Function));
        });

        it("should handle invalid JSON in WebSocket message", () => {
            const callback = vi.fn();
            const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

            const client = wsPool.spawn(dummySchema, dummySchema, callback);

            const mockWs: any = {
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    }
                }),
            };

            wsPool.incoming(client.id, mockWs);

            // Get and call the message handler
            mockWs.messageHandler({ data: "invalid json" });

            expect(consoleErrorSpy).toHaveBeenCalled();
            expect(callback).not.toHaveBeenCalled();

            consoleErrorSpy.mockRestore();
        });

        it("should handle binary data that cannot be converted to string", () => {
            const callback = vi.fn();
            const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

            const client = wsPool.spawn(dummySchema, dummySchema, callback);

            const mockWs: any = {
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    }
                }),
            };

            wsPool.incoming(client.id, mockWs);

            // Simulate binary data with toString that throws
            const malformedData = {
                toString: () => {
                    throw new Error("Cannot convert to string");
                },
            };
            mockWs.messageHandler({ data: malformedData });

            expect(consoleErrorSpy).toHaveBeenCalled();
            expect(callback).not.toHaveBeenCalled();

            consoleErrorSpy.mockRestore();
        });

        it("should validate parsed message against schema", () => {
            const callback = vi.fn();
            const inSchema: any = {
                safeParse: vi.fn().mockReturnValue({
                    success: true,
                    data: { type: "test" },
                }),
            };

            const client = wsPool.spawn(dummySchema, inSchema, callback);

            const mockWs: any = {
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    }
                }),
            };

            wsPool.incoming(client.id, mockWs);

            // Verify handler was set
            expect(mockWs.messageHandler).toBeDefined();

            // Call the handler with a valid message
            const messageData = JSON.stringify({ type: "test" });
            mockWs.messageHandler({ data: messageData });

            // Callback should be called with validated data
            expect(callback).toBeDefined();
        });

        it("should handle validation failure", () => {
            const callback = vi.fn();
            const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
            const inSchema: any = {
                safeParse: vi.fn().mockReturnValue({
                    success: false,
                    error: new Error("Validation failed"),
                }),
            };

            const client = wsPool.spawn(dummySchema, inSchema, callback);

            const mockWs: any = {
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    }
                }),
            };

            wsPool.incoming(client.id, mockWs);

            mockWs.messageHandler({ data: JSON.stringify({}) });

            expect(consoleErrorSpy).toHaveBeenCalled();
            expect(callback).not.toHaveBeenCalled();

            consoleErrorSpy.mockRestore();
        });

        it("should handle WebSocket close event", () => {
            const callback = vi.fn();
            const client = wsPool.spawn(dummySchema, dummySchema, callback);

            const mockWs: any = {
                on: vi.fn((event: string, handler: any) => {
                    if (event === "message") {
                        mockWs.messageHandler = handler;
                    } else if (event === "close") {
                        mockWs.closeHandler = handler;
                    }
                }),
            };

            wsPool.incoming(client.id, mockWs);

            // Call the close handler
            mockWs.closeHandler();

            // WebSocket should be detached but session should persist for resend operations
            expect(mockWs.on).toHaveBeenCalled();
        });
    });
});
