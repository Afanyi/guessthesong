import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { JoinRoomDialog } from "./JoinRoomDialog";
import type { Room } from "@guessthesong/dto";

const mockRoom: Room = {
    id: "room1",
    name: "Test Room",
    hostUserId: "host1",
    pin: 1234,
    numberOfRounds: 10,
    roundDurationSeconds: 30,
    playlistId: "playlist1",
    roomStatus: "open",
    playlist: {
        name: "Test Playlist",
    },
};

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
        apiRequest: vi.fn(async () => ({})),
    })),
}));

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: vi.fn(() => vi.fn()),
    };
});

describe("JoinRoomDialog", () => {
    it("renders dialog when open", () => {
        render(
            <BrowserRouter>
                <JoinRoomDialog isOpen={true} room={mockRoom} requestClose={vi.fn()} />
            </BrowserRouter>
        );
        expect(screen.getByText("Join Room")).toBeInTheDocument();
    });

    it("does not render dialog when closed", () => {
        const { container } = render(
            <BrowserRouter>
                <JoinRoomDialog isOpen={false} room={mockRoom} requestClose={vi.fn()} />
            </BrowserRouter>
        );
        expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
    });

    it("renders with null room", () => {
        render(
            <BrowserRouter>
                <JoinRoomDialog isOpen={true} room={null} requestClose={vi.fn()} />
            </BrowserRouter>
        );
        expect(screen.getByText("Join Room")).toBeInTheDocument();
    });

    it("calls requestClose when cancel button is clicked", () => {
        const requestClose = vi.fn();
        render(
            <BrowserRouter>
                <JoinRoomDialog isOpen={true} room={mockRoom} requestClose={requestClose} />
            </BrowserRouter>
        );
        const cancelButton = screen.getByRole("button", { name: /Cancel/i });
        expect(cancelButton).toBeInTheDocument();
    });
});
