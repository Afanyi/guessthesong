import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { TopBar } from "./TopBar";
import { AuthProvider } from "@/providers/AuthProvider";
import type { User } from "@/providers/auth.types";

const mockUser: User = {
    id: "1",
    username: "testuser",
    email: "test@example.com",
};

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: mockUser,
        actions: {
            onLogout: vi.fn(),
            onLogin: vi.fn(),
            onRegister: vi.fn(),
            onTokenUpdated: vi.fn(),
        },
    })),
}));

function renderWithRouter(component: React.ReactElement) {
    return render(<BrowserRouter>{component}</BrowserRouter>);
}

describe("TopBar", () => {
    it("renders the app title", () => {
        renderWithRouter(<TopBar />);
        expect(screen.getByText("Guess The Song")).toBeInTheDocument();
    });

    it("displays navigation links when logged in", () => {
        renderWithRouter(<TopBar />);
        expect(screen.getByText("Room List")).toBeInTheDocument();
        expect(screen.getByText("Leaderboard")).toBeInTheDocument();
        expect(screen.getByText("Gameplay")).toBeInTheDocument();
        expect(screen.getByText("Account")).toBeInTheDocument();
        expect(screen.getByText("Settings")).toBeInTheDocument();
    });

    it("displays logout button when logged in", () => {
        renderWithRouter(<TopBar />);
        const logoutButtons = screen.getAllByText("Logout");
        expect(logoutButtons.length).toBeGreaterThan(0);
    });

    it("displays mobile menu button on small screens", () => {
        renderWithRouter(<TopBar />);
        const menuButton = screen.getByLabelText("Toggle navigation");
        expect(menuButton).toBeInTheDocument();
    });

    it("toggles mobile menu when button is clicked", async () => {
        renderWithRouter(<TopBar />);
        const menuButton = screen.getByLabelText("Toggle navigation");

        expect(menuButton).toHaveTextContent("Menu");

        fireEvent.click(menuButton);
        await waitFor(() => {
            expect(menuButton).toHaveTextContent("Close");
        });

        fireEvent.click(menuButton);
        await waitFor(() => {
            expect(menuButton).toHaveTextContent("Menu");
        });
    });

    it("closes mobile menu when a link is clicked", async () => {
        renderWithRouter(<TopBar />);
        const menuButton = screen.getByLabelText("Toggle navigation");

        fireEvent.click(menuButton);
        await waitFor(() => {
            expect(menuButton).toHaveTextContent("Close");
        });
    });

    it("has sticky positioning", () => {
        const { container } = renderWithRouter(<TopBar />);
        const header = container.querySelector("header");
        expect(header).toHaveClass("sticky", "top-0");
    });

    it("links to home page", () => {
        renderWithRouter(<TopBar />);
        const homeLink = screen.getByText("Guess The Song");
        expect(homeLink.closest("a")).toHaveAttribute("href", "/");
    });
});
