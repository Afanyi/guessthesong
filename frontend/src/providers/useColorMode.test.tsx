import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useColorMode } from "./useColorMode";
import { ColorModeProvider } from "./ColorModeProvider";
import React from "react";

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

describe("useColorMode", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("throws error when used outside provider", () => {
        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => {
            renderHook(() => useColorMode());
        }).toThrow();

        consoleErrorSpy.mockRestore();
    });

    it("returns color mode hook within provider", () => {
        const { result } = renderHook(() => useColorMode(), {
            wrapper: ({ children }: { children: React.ReactNode }) =>
                React.createElement(ColorModeProvider, null, children),
        });

        expect(result.current).toBeDefined();
    });
});
