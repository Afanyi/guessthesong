import { describe, it, expect, vi } from "vitest";
import { Gameplay } from "./Gameplay";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser" },
    })),
}));

describe("Gameplay", () => {
    it("is a valid component", () => {
        expect(Gameplay).toBeDefined();
    });
});
