import { describe, it, expect, vi } from "vitest";
import { UserAccount } from "./UserAccount";

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser", email: "test@example.com" },
    })),
}));

describe("UserAccount", () => {
    it("is a valid component", () => {
        expect(UserAccount).toBeDefined();
    });
});
