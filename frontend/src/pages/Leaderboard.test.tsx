import { describe, it, expect, vi } from "vitest";
import { Leaderboard } from "./Leaderboard";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser" },
    })),
}));

describe("Leaderboard", () => {
    it("is a valid component", () => {
        expect(Leaderboard).toBeDefined();
    });
});
