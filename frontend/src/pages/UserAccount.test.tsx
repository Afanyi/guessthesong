import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act, waitFor, fireEvent } from "@testing-library/react";
import { toast } from "sonner";

import { UserAccount } from "./UserAccount";

const mockApiRequest = vi.fn();

// Mock child components
vi.mock("@/components/YoutubeImporter", () => ({
    YoutubeImporter: () => <div data-testid="youtube-importer">Youtube Importer</div>,
}));

vi.mock("@/components/JoinRoomDialog", () => ({
    JoinRoomDialog: ({ isOpen }: any) =>
        isOpen ? <div data-testid="join-room-dialog">Join Room Dialog</div> : null,
}));

vi.mock("@/hooks/useApiRequest", () => ({
    useApiRequest: vi.fn(() => ({
        apiRequest: mockApiRequest,
    })),
}));

vi.mock("@/providers/useAuth", () => ({
    useAuth: vi.fn(() => ({
        isLoggedIn: true,
        user: { id: "1", username: "testuser", email: "test@example.com" },
        actions: { onLogout: vi.fn(), onTokenUpdated: vi.fn() },
    })),
}));

vi.mock("sonner", () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn(),
        message: vi.fn(),
    },
}));

function renderWithRouter(component: React.ReactElement) {
    return render(<BrowserRouter>{component}</BrowserRouter>);
}

describe("UserAccount", () => {
    let mockWriteText: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockWriteText = vi.fn().mockResolvedValue(undefined);

        Object.defineProperty(navigator, "clipboard", {
            value: {
                writeText: mockWriteText,
            },
            configurable: true,
            writable: true,
        });

        mockApiRequest.mockImplementation(async (path) => {
            if (path === "/auth/me")
                return {
                    user: {
                        id: "1",
                        username: "testuser",
                        email: "test@example.com",
                        avatarStyle: "pixel-art",
                        avatarSeed: "seed",
                    },
                };
            if (path === "/users/rooms") return [];
            if (path === "/achievements") return [];
            if (path.includes("/achievements")) return [];
            return {};
        });
    });

    afterEach(() => {
        // No need to unstubAllGlobals if we used defineProperty
    });

    it("renders loading state initially", async () => {
        let resolveMe: any;
        mockApiRequest.mockReturnValueOnce(
            new Promise((resolve) => {
                resolveMe = resolve;
            })
        );

        renderWithRouter(<UserAccount />);
        expect(screen.getByText(/Loading account.../i)).toBeInTheDocument();

        await act(async () => {
            resolveMe({ user: { id: "1", username: "testuser", email: "test@example.com" } });
        });
    });

    it("renders account details after loading", async () => {
        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        expect(screen.getByLabelText(/Username/i)).toHaveValue("testuser");
        expect(screen.getByLabelText(/Email/i)).toHaveValue("test@example.com");
        expect(screen.getByText(/Created rooms/i)).toBeInTheDocument();
    });

    it("handles failed load", async () => {
        mockApiRequest.mockImplementation(async (path) => {
            if (path === "/auth/me") return { user: null };
            return [];
        });

        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        expect(screen.getByText(/Failed to load account/i)).toBeInTheDocument();
    });

    it("handles profile save success", async () => {
        mockApiRequest.mockImplementation(async (path, method) => {
            if (path === "/auth/me" && method === "GET")
                return { user: { id: "1", username: "testuser", email: "test@example.com" } };
            if (path === "/users" && method === "PUT") {
                return {
                    user: { id: "1", username: "testuser", email: "test@example.com" },
                    accessToken: null,
                };
            }
            return [];
        });

        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        const newPasswordInput = screen.getByLabelText(/New password/i);
        await act(async () => {
            fireEvent.change(newPasswordInput, { target: { value: "newpassword123" } });
        });

        const saveButton = screen.getByText(/Save changes/i);
        await act(async () => {
            saveButton.click();
        });

        expect(mockApiRequest).toHaveBeenCalledWith(
            "/users",
            "PUT",
            expect.objectContaining({
                payload: expect.objectContaining({ password: "newpassword123" }),
            })
        );

        expect(toast.success).toHaveBeenCalledWith("Profile updated");
    });

    it("handles profile save error", async () => {
        mockApiRequest.mockImplementation(async (path, method) => {
            if (path === "/auth/me" && method === "GET")
                return { user: { id: "1", username: "testuser", email: "test@example.com" } };
            if (path === "/users" && method === "PUT") {
                throw new Error("Update failed");
            }
            return [];
        });

        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        const newPasswordInput = screen.getByLabelText(/New password/i);
        await act(async () => {
            fireEvent.change(newPasswordInput, { target: { value: "newpassword123" } });
        });

        const saveButton = screen.getByText(/Save changes/i);
        await act(async () => {
            saveButton.click();
        });

        expect(toast.error).toHaveBeenCalledWith("Update failed", expect.anything());
    });

    it("does not call PUT when nothing changed", async () => {
        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        const saveButton = screen.getByText(/Save changes/i);
        await act(async () => {
            saveButton.click();
        });

        expect(mockApiRequest).not.toHaveBeenCalledWith("/users", "PUT", expect.anything());
        expect(toast.message).toHaveBeenCalledWith("No changes to save");
    });

    it("handles account deletion", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);

        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        const deleteButton = screen.getByText(/Delete account/i);
        await act(async () => {
            deleteButton.click();
        });

        expect(mockApiRequest).toHaveBeenCalledWith("/users", "DELETE", expect.anything());
    });

    it("handles room actions", async () => {
        const mockWriteTextLocal = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            value: {
                writeText: mockWriteTextLocal,
            },
            configurable: true,
            writable: true,
        });

        mockApiRequest.mockImplementation(async (path, _method) => {
            if (path === "/auth/me")
                return { user: { id: "1", username: "testuser", email: "test@example.com" } };
            if (path === "/users/rooms")
                return [
                    {
                        id: "room1",
                        name: "My Room",
                        playlist: { name: "Hits" },
                        numberOfRounds: 5,
                        roomStatus: "LOBBY",
                    },
                ];
            return [];
        });

        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        // Wait for My Room to be in the document
        await waitFor(() => {
            expect(screen.getByText("My Room")).toBeInTheDocument();
        });

        // Find Copy link button
        const buttons = screen.getAllByRole("button");
        const copyLinkButton = buttons.find((b) => b.textContent?.includes("Copy link"));

        expect(copyLinkButton).toBeDefined();

        await act(async () => {
            copyLinkButton!.click();
            await new Promise((resolve) => setTimeout(resolve, 100));
        });

        expect(mockWriteTextLocal).toHaveBeenCalled();
        expect(toast.success).toHaveBeenCalledWith("Copied link");
    });

    it("renders achievements", async () => {
        mockApiRequest.mockImplementation(async (path) => {
            if (path === "/auth/me")
                return {
                    user: {
                        id: "1",
                        gamesWon: 5,
                        gamesPlayed: 10,
                        totalScore: 100,
                        username: "testuser",
                        email: "test@example.com",
                    },
                };
            if (path === "/achievements")
                return [
                    {
                        id: "a1",
                        name: "Winner",
                        points: 10,
                        threshold: 1,
                        metric: "wins",
                        icon: "🏆",
                        description: "Win a game",
                    },
                    {
                        id: "a2",
                        name: "Experienced",
                        points: 20,
                        threshold: 20,
                        metric: "played",
                        icon: "⭐",
                        description: "Play 20 games",
                    },
                    {
                        id: "a3",
                        name: "Scorer",
                        points: 30,
                        threshold: 50,
                        metric: "score",
                        icon: "🔥",
                        description: "Get 50 points",
                    },
                ];
            if (path.startsWith("/users/1/achievements")) return [{ achievementId: "a1" }];
            return [];
        });

        await act(async () => {
            renderWithRouter(<UserAccount />);
        });

        expect(screen.getByText(/Winner/i)).toBeInTheDocument();
        expect(screen.getByText(/Experienced/i)).toBeInTheDocument();
        expect(screen.getAllByText(/Unlocked/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Locked/i).length).toBeGreaterThan(0);
    });
});
