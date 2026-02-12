import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { LoginPage } from "./Login";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: false,
        user: null,
        actions: {
            onLogin: vi.fn().mockResolvedValue(undefined),
            onLogout: vi.fn(),
            onRegister: vi.fn(),
            onTokenUpdated: vi.fn(),
        },
    })),
}));

function renderWithRouter(component: React.ReactElement) {
    return render(<BrowserRouter>{component}</BrowserRouter>);
}

describe("LoginPage", () => {
    it("renders login form with title", () => {
        renderWithRouter(<LoginPage />);
        expect(screen.getByText("Sign in to your account")).toBeInTheDocument();
    });

    it("renders email input field", () => {
        renderWithRouter(<LoginPage />);
        const emailInput = screen.getByLabelText("E-Mail");
        expect(emailInput).toBeInTheDocument();
        expect(emailInput).toHaveAttribute("type", "email");
    });

    it("renders password input field", () => {
        renderWithRouter(<LoginPage />);
        const passwordInput = screen.getByLabelText("Password");
        expect(passwordInput).toBeInTheDocument();
        expect(passwordInput).toHaveAttribute("type", "password");
    });

    it("renders submit button", () => {
        renderWithRouter(<LoginPage />);
        const submitButton = screen.getByRole("button", { name: /Sign In/i });
        expect(submitButton).toBeInTheDocument();
    });

    it("renders register link", () => {
        renderWithRouter(<LoginPage />);
        const registerLink = screen.getByText("New here? Register");
        expect(registerLink).toBeInTheDocument();
        expect(registerLink).toHaveAttribute("href", "/auth/register");
    });

    it("has accessible form structure", () => {
        renderWithRouter(<LoginPage />);
        const form = screen.getByPlaceholderText("Enter your email").closest("form");
        expect(form).toBeInTheDocument();
    });
});
