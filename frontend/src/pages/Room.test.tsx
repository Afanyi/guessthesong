import { describe, it, expect, vi } from "vitest";
import { Room } from "./Room";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser" },
    })),
}));

describe("Room", () => {
    it("is a valid component", () => {
        expect(Room).toBeDefined();
    });
});
