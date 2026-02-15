import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { UserAchievementsModal } from "./UserAchievements";

const mockApiRequest = vi.fn().mockImplementation(async (path, _method, options) => {
    options?.setInProgress?.(true);
    try {
        if (path === "/achievements") {
            return [
                {
                    id: "a1",
                    name: "Winner",
                    description: "Win 5 games",
                    points: 100,
                    metric: "wins",
                    threshold: 5,
                },
                {
                    id: "a2",
                    name: "Pro",
                    description: "Score 10000 points",
                    points: 500,
                    metric: "score",
                    threshold: 10000,
                },
            ];
        }
        if (path.includes("/achievements")) {
            return [{ achievementId: "a1", unlockedAt: "2024-01-01" }];
        }
        return [];
    } finally {
        options?.setInProgress?.(false);
    }
});

vi.mock("@/hooks/useApiRequest", () => ({
    useApiRequest: vi.fn(() => ({
        apiRequest: mockApiRequest,
    })),
}));

const mockUser: any = {
    id: "user1",
    username: "testuser",
    avatarStyle: "pixel-art",
    avatarSeed: "seed1",
    gamesWon: 10,
    gamesPlayed: 50,
    totalScore: 5000,
};

describe("UserAchievementsModal", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders user details and achievement points", async () => {
        await act(async () => {
            render(<UserAchievementsModal user={mockUser} onClose={vi.fn()} />);
        });

        expect(screen.getByText(new RegExp(mockUser.username, "i"))).toBeInTheDocument();
        expect(screen.getByText("Achievement Points")).toBeInTheDocument();
        expect(screen.getByText("100")).toBeInTheDocument();
    });

    it("displays achievements and progress", async () => {
        await act(async () => {
            render(<UserAchievementsModal user={mockUser} onClose={vi.fn()} />);
        });

        expect(screen.getByText(/Winner/)).toBeInTheDocument();
        expect(screen.getByText("Win 5 games")).toBeInTheDocument();
        expect(screen.getByText("5 / 5")).toBeInTheDocument();
        expect(screen.getByText(/⭐ Pro/)).toBeInTheDocument();
        expect(screen.getByText("5000 / 10000")).toBeInTheDocument();
    });

    it("calls onClose when overlay is clicked", async () => {
        const onClose = vi.fn();

        await act(async () => {
            render(<UserAchievementsModal user={mockUser} onClose={onClose} />);
        });

        const overlay = screen.getByTestId("achievements-overlay");
        await act(async () => {
            overlay.click();
        });

        expect(onClose).toHaveBeenCalled();
    });

    it("does not call onClose when content is clicked", async () => {
        const onClose = vi.fn();

        await act(async () => {
            render(<UserAchievementsModal user={mockUser} onClose={onClose} />);
        });

        const content = screen.getByTestId("achievements-content");
        await act(async () => {
            content.click();
        });

        expect(onClose).not.toHaveBeenCalled();
    });
});
