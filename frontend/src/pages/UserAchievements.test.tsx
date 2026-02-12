import { describe, it, expect, vi } from "vitest";
import { UserAchievementsModal } from "./UserAchievements";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser" },
    })),
}));

describe("UserAchievementsModal", () => {
    it("is a valid component", () => {
        expect(UserAchievementsModal).toBeDefined();
    });
});
