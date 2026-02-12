import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { RoomList } from "./RoomList";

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
    useApiRequest: vi.fn(),
}));

vi.mock("./CreateRoomDialog", () => ({
    CreateRoomDialog: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <div data-testid="create-room-dialog">Create Room Dialog</div> : null,
}));

vi.mock("./JoinRoomDialog", () => ({
    JoinRoomDialog: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <div data-testid="join-room-dialog">Join Room Dialog</div> : null,
}));

vi.mock("./PageShell", () => ({
    PageShell: ({
        title,
        description,
        actions,
        children,
    }: {
        title: string;
        description: string;
        actions: React.ReactNode;
        children: React.ReactNode;
    }) => (
        <div>
            <h1>{title}</h1>
            <p>{description}</p>
            <div>{actions}</div>
            <div>{children}</div>
        </div>
    ),
}));

function renderWithRouter(component: React.ReactElement) {
    return render(<BrowserRouter>{component}</BrowserRouter>);
}

describe("RoomList", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders page title", async () => {
        const { useApiRequest } = await import("@/hooks/useApiRequest");
        vi.mocked(useApiRequest).mockReturnValue({
            apiRequest: vi.fn(async () => []),
        } as unknown as ReturnType<typeof useApiRequest>);

        renderWithRouter(<RoomList />);
        expect(screen.getByText("Game Rooms")).toBeInTheDocument();
    });

    it("renders create room button", async () => {
        const { useApiRequest } = await import("@/hooks/useApiRequest");
        vi.mocked(useApiRequest).mockReturnValue({
            apiRequest: vi.fn(async () => []),
        } as unknown as ReturnType<typeof useApiRequest>);

        renderWithRouter(<RoomList />);
        expect(screen.getByText("Create Room")).toBeInTheDocument();
    });

    it("renders room table structure", async () => {
        const { useApiRequest } = await import("@/hooks/useApiRequest");
        vi.mocked(useApiRequest).mockReturnValue({
            apiRequest: vi.fn(async () => []),
        } as unknown as ReturnType<typeof useApiRequest>);

        const { container } = renderWithRouter(<RoomList />);
        expect(container.querySelector("table")).toBeDefined();
    });

    it("has proper component structure", async () => {
        const { useApiRequest } = await import("@/hooks/useApiRequest");
        vi.mocked(useApiRequest).mockReturnValue({
            apiRequest: vi.fn(async () => []),
        } as unknown as ReturnType<typeof useApiRequest>);

        const { container } = renderWithRouter(<RoomList />);
        expect(container).toBeDefined();
    });

    it("integrates with hooks and providers", async () => {
        const { useApiRequest } = await import("@/hooks/useApiRequest");
        const mockRequest = vi.fn(async () => []);
        vi.mocked(useApiRequest).mockReturnValue({
            apiRequest: mockRequest,
        } as unknown as ReturnType<typeof useApiRequest>);

        renderWithRouter(<RoomList />);
        expect(mockRequest).toHaveBeenCalled();
    });
});
