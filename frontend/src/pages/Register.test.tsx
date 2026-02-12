import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { RegisterPage } from "./Register";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: false,
        user: null,
        actions: {
            onRegister: vi.fn().mockResolvedValue(undefined),
            onLogin: vi.fn(),
            onLogout: vi.fn(),
            onTokenUpdated: vi.fn(),
        },
    })),
}));

function renderWithRouter(component: React.ReactElement) {
    return render(<BrowserRouter>{component}</BrowserRouter>);
}

describe("RegisterPage", () => {
    it("renders register form", () => {
        renderWithRouter(<RegisterPage />);
        const button = screen.getByRole("button", { name: /Register/i });
        expect(button).toBeInTheDocument();
    });

    it("renders username input field", () => {
        renderWithRouter(<RegisterPage />);
        expect(screen.getByPlaceholderText("Enter username")).toBeInTheDocument();
    });

    it("renders email input field", () => {
        renderWithRouter(<RegisterPage />);
        expect(screen.getByPlaceholderText("Enter email")).toBeInTheDocument();
    });

    it("renders password input field", () => {
        renderWithRouter(<RegisterPage />);
        expect(screen.getByPlaceholderText("Enter password")).toBeInTheDocument();
    });

    it("renders submit button", () => {
        renderWithRouter(<RegisterPage />);
        const button = screen.getByRole("button", { name: /Register/i });
        expect(button).toBeInTheDocument();
    });

    it("has login link", () => {
        renderWithRouter(<RegisterPage />);
        expect(screen.getByText(/Already have an account/i)).toBeInTheDocument();
    });
});
