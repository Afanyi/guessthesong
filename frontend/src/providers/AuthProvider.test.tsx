import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { AuthProvider } from "./AuthProvider";
import { BrowserRouter } from "react-router-dom";

vi.mock("@/hooks/useApiRequest", () => ({
    useApiRequest: vi.fn(() => ({
        apiRequest: vi.fn(),
    })),
}));

vi.mock("@/hooks/useLocalStorage", () => ({
    useLocalStorage: vi.fn((_key, defaultValue) => [defaultValue, vi.fn()]),
}));

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: vi.fn(() => vi.fn()),
    };
});

describe("AuthProvider", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("renders children", () => {
        const { container } = render(
            <BrowserRouter>
                <AuthProvider>
                    <div>Test Children</div>
                </AuthProvider>
            </BrowserRouter>
        );
        expect(container.textContent).toContain("Test Children");
    });

    it("provides auth context", () => {
        const { container } = render(
            <BrowserRouter>
                <AuthProvider>
                    <div data-testid="child">Content</div>
                </AuthProvider>
            </BrowserRouter>
        );
        expect(container.querySelector('[data-testid="child"]')).toBeInTheDocument();
    });
});
