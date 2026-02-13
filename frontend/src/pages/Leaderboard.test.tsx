import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { Leaderboard } from "./Leaderboard";

const mockApiRequest = vi.fn();

vi.mock("@/hooks/useApiRequest", () => ({
    useApiRequest: vi.fn(() => ({
        apiRequest: mockApiRequest,
    })),
}));

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser" },
    })),
}));

// Mock UserAchievementsModal to avoid deep testing it here
vi.mock("./UserAchievements", () => ({
    UserAchievementsModal: ({ user, onClose }: any) => (
        <div data-testid="user-achievements-modal">
            <span>Achievements for {user.username}</span>
            <button onClick={onClose}>Close</button>
        </div>
    ),
}));

describe("Leaderboard", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders page title and description", async () => {
        mockApiRequest.mockResolvedValue([]);
        await act(async () => {
            render(<Leaderboard />);
        });
        expect(screen.getByText("Leaderboard")).toBeInTheDocument();
        expect(screen.getByText(/Who's currently leading?/)).toBeInTheDocument();
    });

    it("fetches and displays leaderboard data", async () => {
        const mockData = [
            {
                id: "1",
                position: 1,
                username: "proplayer",
                avatarStyle: "pixel-art",
                avatarSeed: "seed1",
                gamesWon: 10,
                gamesPlayed: 20,
                totalScore: 1000,
            },
        ];
        mockApiRequest.mockResolvedValue(mockData);

        await act(async () => {
            render(<Leaderboard />);
        });

        expect(mockApiRequest).toHaveBeenCalledWith("/leaderboard", "GET");
        expect(screen.getByText("proplayer")).toBeInTheDocument();
        expect(screen.getByText("10")).toBeInTheDocument();
        expect(screen.getByText("20")).toBeInTheDocument();
        expect(screen.getByText("1000")).toBeInTheDocument();
    });

    it("opens achievements modal when a user row is clicked", async () => {
        const mockData = [
            {
                id: "1",
                position: 1,
                username: "proplayer",
                avatarStyle: "pixel-art",
                avatarSeed: "seed1",
                gamesWon: 10,
                gamesPlayed: 20,
                totalScore: 1000,
            },
        ];
        mockApiRequest.mockResolvedValue(mockData);

        await act(async () => {
            render(<Leaderboard />);
        });

        const row = screen.getByText("proplayer").closest("tr");
        expect(row).toBeInTheDocument();

        await act(async () => {
            row?.click();
        });

        expect(screen.getByTestId("user-achievements-modal")).toBeInTheDocument();
        expect(screen.getByText("Achievements for proplayer")).toBeInTheDocument();
    });

    it("closes achievements modal when close button is clicked", async () => {
        const mockData = [
            {
                id: "1",
                username: "proplayer",
                // ... other fields
            },
        ];
        mockApiRequest.mockResolvedValue(mockData);

        await act(async () => {
            render(<Leaderboard />);
        });

        await act(async () => {
            screen.getByText("proplayer").click();
        });

        expect(screen.getByTestId("user-achievements-modal")).toBeInTheDocument();

        await act(async () => {
            screen.getByText("Close").click();
        });

        expect(screen.queryByTestId("user-achievements-modal")).not.toBeInTheDocument();
    });
});
