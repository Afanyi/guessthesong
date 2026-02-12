import { describe, it, expect, vi } from "vitest";
import { RoomLobby } from "./RoomLobby";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser" },
    })),
}));

vi.mock("@/hooks/useApiRequest", () => ({
    useApiRequest: vi.fn(() => ({
        apiRequest: vi.fn(),
    })),
}));

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useParams: vi.fn(() => ({ roomId: "room1" })),
    };
});

describe("RoomLobby", () => {
    it("is a valid component", () => {
        expect(RoomLobby).toBeDefined();
    });
});
