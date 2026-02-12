import { describe, it, expect, vi } from "vitest";
import { validateEnv, type EnvConfig } from "./env.config";

describe("env.config", () => {
    it("should validate correct environment variables", () => {
        const mockEnv = {
            PORT: "3000",
            DATABASE_URL: "postgresql://localhost/db",
            NODE_ENV: "test",
            JWT_SECRET: "test-secret",
            GEMINI_API_KEY: "test-key",
            BACKEND_BASE_URL: "http://localhost:3000",
            CORS_ORIGIN: "http://localhost:5173",
        };

        const result = validateEnv(mockEnv);

        expect(result).toBeDefined();
        expect(result.PORT).toBe(3000);
        expect(result.DATABASE_URL).toBe("postgresql://localhost/db");
    });

    it("should use defaults for optional fields", () => {
        const mockEnv = {
            DATABASE_URL: "postgresql://localhost/db",
            GEMINI_API_KEY: "test-key",
            BACKEND_BASE_URL: "http://localhost:3000",
            CORS_ORIGIN: "http://localhost:5173",
        };

        const result = validateEnv(mockEnv);

        expect(result.PORT).toBe(3000);
        expect(result.NODE_ENV).toBe("development");
    });

    it("should exit on invalid environment variables", () => {
        const exitSpy = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        const mockEnv = {
            DATABASE_URL: "", // Invalid: empty string
            GEMINI_API_KEY: "test-key",
            BACKEND_BASE_URL: "http://localhost:3000",
            CORS_ORIGIN: "http://localhost:5173",
        };

        validateEnv(mockEnv);

        expect(exitSpy).toHaveBeenCalledWith(1);
        expect(errorSpy).toHaveBeenCalled();

        exitSpy.mockRestore();
        errorSpy.mockRestore();
    });

    it("should exit when required field is missing", () => {
        const exitSpy = vi.spyOn(process, "exit").mockImplementation(() => undefined as never);
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        const mockEnv = {
            // Missing GEMINI_API_KEY
            DATABASE_URL: "postgresql://localhost/db",
            BACKEND_BASE_URL: "http://localhost:3000",
            CORS_ORIGIN: "http://localhost:5173",
        };

        validateEnv(mockEnv);

        expect(exitSpy).toHaveBeenCalledWith(1);
        expect(errorSpy).toHaveBeenCalled();

        exitSpy.mockRestore();
        errorSpy.mockRestore();
    });
});
