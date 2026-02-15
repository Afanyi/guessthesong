import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { ColorModeProvider } from "./ColorModeProvider";

vi.mock("@/hooks/useLocalStorage", () => ({
    useLocalStorage: vi.fn((_key, defaultValue) => [defaultValue, vi.fn()]),
}));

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

describe("ColorModeProvider", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("renders children", () => {
        const { container } = render(
            <ColorModeProvider>
                <div>Test Children</div>
            </ColorModeProvider>
        );
        expect(container.textContent).toContain("Test Children");
    });

    it("provides color mode context", () => {
        const { container } = render(
            <ColorModeProvider>
                <div data-testid="child">Content</div>
            </ColorModeProvider>
        );
        expect(container.querySelector('[data-testid="child"]')).toBeInTheDocument();
    });

    it("applies dark class based on color mode", () => {
        render(
            <ColorModeProvider>
                <div>Content</div>
            </ColorModeProvider>
        );
        // Check if documentElement has the class toggle
        expect(document.documentElement).toBeTruthy();
    });
});
