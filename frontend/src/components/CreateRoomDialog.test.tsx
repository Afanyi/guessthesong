import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { CreateRoomDialog } from "./CreateRoomDialog";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser", email: "test@example.com" },
        actions: {
            onLogout: vi.fn(),
            onLogin: vi.fn(),
            onRegister: vi.fn(),
            onTokenUpdated: vi.fn(),
        },
    })),
}));

vi.mock("@/hooks/useApiRequest", () => ({
    useApiRequest: vi.fn(() => ({
        apiRequest: vi.fn(async () => ({
            playlists: [{ id: "1", name: "Test Playlist", imageUrl: "", description: "" }],
        })),
    })),
}));

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: vi.fn(() => vi.fn()),
    };
});

describe("CreateRoomDialog", () => {
    it("renders dialog when open", () => {
        render(
            <BrowserRouter>
                <CreateRoomDialog isOpen={true} requestClose={vi.fn()} onCreated={vi.fn()} />
            </BrowserRouter>
        );
        expect(screen.getByText("Create Room")).toBeInTheDocument();
    });

    it("does not render dialog when closed", () => {
        const { container } = render(
            <BrowserRouter>
                <CreateRoomDialog isOpen={false} requestClose={vi.fn()} onCreated={vi.fn()} />
            </BrowserRouter>
        );
        expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
    });

    it("renders room name input", () => {
        render(
            <BrowserRouter>
                <CreateRoomDialog isOpen={true} requestClose={vi.fn()} onCreated={vi.fn()} />
            </BrowserRouter>
        );
        expect(screen.getByLabelText("Room Name")).toBeInTheDocument();
    });

    it("renders PIN input", () => {
        render(
            <BrowserRouter>
                <CreateRoomDialog isOpen={true} requestClose={vi.fn()} onCreated={vi.fn()} />
            </BrowserRouter>
        );
        expect(screen.getByLabelText("PIN")).toBeInTheDocument();
    });

    it("renders rounds input", () => {
        render(
            <BrowserRouter>
                <CreateRoomDialog isOpen={true} requestClose={vi.fn()} onCreated={vi.fn()} />
            </BrowserRouter>
        );
        expect(screen.getByLabelText("Rounds")).toBeInTheDocument();
    });

    it("calls requestClose when cancel button is clicked", () => {
        const requestClose = vi.fn();
        render(
            <BrowserRouter>
                <CreateRoomDialog isOpen={true} requestClose={requestClose} onCreated={vi.fn()} />
            </BrowserRouter>
        );
        const cancelButton = screen.getByRole("button", { name: /Cancel/i });
        fireEvent.click(cancelButton);
        expect(requestClose).toHaveBeenCalled();
    });
});
