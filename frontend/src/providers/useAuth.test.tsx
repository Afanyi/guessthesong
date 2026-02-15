import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAuth } from "./useAuth";
import { AuthProvider } from "./AuthProvider";
import { BrowserRouter } from "react-router-dom";
import React from "react";

describe("useAuth", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("throws error when used outside AuthProvider", () => {
        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => {
            renderHook(() => useAuth());
        }).toThrow("useAuth must be used within the AuthProvider");

        consoleErrorSpy.mockRestore();
    });

    it("returns auth context within provider", () => {
        const { result } = renderHook(() => useAuth(), {
            wrapper: ({ children }: { children: React.ReactNode }) =>
                React.createElement(
                    BrowserRouter,
                    null,
                    React.createElement(AuthProvider, null, children)
                ),
        });

        expect(result.current).toBeDefined();
        expect(result.current.isLoggedIn).toBeDefined();
        expect(result.current.user).toBeDefined();
        expect(result.current.actions).toBeDefined();
    });

    it("initializes with logged out state", () => {
        const { result } = renderHook(() => useAuth(), {
            wrapper: ({ children }: { children: React.ReactNode }) =>
                React.createElement(
                    BrowserRouter,
                    null,
                    React.createElement(AuthProvider, null, children)
                ),
        });

        expect(result.current.isLoggedIn).toBe(false);
        expect(result.current.user).toBeNull();
        expect(result.current.accessToken).toBeNull();
    });

    it("has onLogin, onLogout, and onRegister actions", () => {
        const { result } = renderHook(() => useAuth(), {
            wrapper: ({ children }: { children: React.ReactNode }) =>
                React.createElement(
                    BrowserRouter,
                    null,
                    React.createElement(AuthProvider, null, children)
                ),
        });

        expect(typeof result.current.actions.onLogin).toBe("function");
        expect(typeof result.current.actions.onLogout).toBe("function");
        expect(typeof result.current.actions.onRegister).toBe("function");
        expect(typeof result.current.actions.onTokenUpdated).toBe("function");
    });
});
