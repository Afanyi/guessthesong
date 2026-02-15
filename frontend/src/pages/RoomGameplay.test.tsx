import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { useRef, useEffect } from "react";
import { RoomGameplay } from "./RoomGameplay";

// Mock howler
vi.mock("howler", () => {
    const HowlMock = vi.fn().mockImplementation(function () {
        return {
            stop: vi.fn(),
            unload: vi.fn(),
            play: vi.fn(),
        };
    });
    return { Howl: HowlMock };
});

// Mock Visualizer
vi.mock("../components/Visualizer", () => ({
    Visualizer: () => <div data-testid="visualizer">Visualizer</div>,
}));

const mockRoomState: any = {
    state: "gameplay",
    chat: [
        { author: "Alice", text: "Hello!" },
        { author: "Bob", text: "Guess this!" },
    ],
    players: [
        { name: "Alice", points: 10, done: true, avatarStyle: "lorelei", avatarSeed: "alice" },
        { name: "Bob", points: 5, done: false, avatarStyle: "lorelei", avatarSeed: "bob" },
    ],
    options: {
        roundDurationSeconds: 30,
    },
    titleHint: "R_c_ _o_l",
    leaderboardOpen: false,
};

describe("RoomGameplay", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders gameplay UI", () => {
        render(<RoomGameplay roomState={mockRoomState} sendMessage={vi.fn()} />);
        expect(screen.getByTestId("visualizer")).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Chat or guess here/i)).toBeInTheDocument();
        expect(screen.getByText("Alice:")).toBeInTheDocument();
        expect(screen.getByText("Hello!")).toBeInTheDocument();
        expect(screen.getByText("Bob:")).toBeInTheDocument();
        expect(screen.getByText("Guess this!")).toBeInTheDocument();
        expect(screen.getByText("R_c_ _o_l")).toBeInTheDocument();
    });

    it("calls sendMessage when chat message is sent", () => {
        const sendMessage = vi.fn();
        render(<RoomGameplay roomState={mockRoomState} sendMessage={sendMessage} />);

        const input = screen.getByPlaceholderText(/Chat or guess here/i);
        fireEvent.change(input, { target: { value: "Rickroll" } });
        fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

        expect(sendMessage).toHaveBeenCalledWith({
            type: "chat",
            text: "Rickroll",
        });
    });

    it("handles skip and stop buttons", () => {
        const sendMessage = vi.fn();
        render(<RoomGameplay roomState={mockRoomState} sendMessage={sendMessage} />);

        fireEvent.click(screen.getByText("Skip round"));
        expect(sendMessage).toHaveBeenCalledWith({ type: "skip" });

        fireEvent.click(screen.getByText("Stop game"));
        expect(sendMessage).toHaveBeenCalledWith({ type: "stop" });
    });

    it("handles reactions", () => {
        const sendMessage = vi.fn();
        render(<RoomGameplay roomState={mockRoomState} sendMessage={sendMessage} />);

        fireEvent.click(screen.getByText("👍"));
        expect(sendMessage).toHaveBeenCalledWith({ type: "reaction", emoji: "👍" });
    });

    it("toggles emoji picker and selects an emoji", () => {
        render(<RoomGameplay roomState={mockRoomState} sendMessage={vi.fn()} />);

        const emojiButton = screen.getByText("😊");
        fireEvent.click(emojiButton);

        const heartEmoji = screen.getByText("😍");
        fireEvent.click(heartEmoji);

        const input = screen.getByPlaceholderText(/Chat or guess here/i);
        expect(input).toHaveValue("😍");
        expect(screen.queryByText("😍")).not.toBeInTheDocument(); // Picker should be closed
    });

    it("handles resizing the chat pane", () => {
        render(<RoomGameplay roomState={mockRoomState} sendMessage={vi.fn()} />);

        const divider = screen.getByTestId("chat-divider");

        // Mock setPointerCapture
        divider.setPointerCapture = vi.fn();

        fireEvent.pointerDown(divider, { pointerId: 1 });
        expect(divider.setPointerCapture).toHaveBeenCalledWith(1);

        fireEvent.pointerMove(divider, { clientX: 500 }); // viewport.clientWidth is usually 1024 in JSDOM?
        fireEvent.pointerUp(divider);
    });

    it("throws error if state is not gameplay", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        expect(() =>
            render(<RoomGameplay roomState={{ state: "lobby" } as any} sendMessage={vi.fn()} />)
        ).toThrow("Room state is not gameplay");
    });

    it("handles audio load and play errors", async () => {
        let roomRef: any;
        const TestWrapper = () => {
            const ref = useRef<any>(null);
            useEffect(() => {
                roomRef = ref.current;
            }, []);
            return <RoomGameplay ref={ref} roomState={mockRoomState} sendMessage={vi.fn()} />;
        };

        const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
        render(<TestWrapper />);

        const { Howl } = await import("howler");
        roomRef.restartTimerAndMusic("test.mp3");

        const howlOptions = (Howl as any).mock.calls[0][0];

        howlOptions.onload();
        expect(logSpy).toHaveBeenCalledWith("Audio loaded successfully");

        howlOptions.onloaderror(1, "error");
        expect(consoleSpy).toHaveBeenCalledWith("Audio load error:", { id: 1, error: "error" });

        howlOptions.onplayerror(2, "error");
        expect(consoleSpy).toHaveBeenCalledWith("Audio play error:", { id: 2, error: "error" });
    });

    it("exposes restart and stop methods via ref", async () => {
        let roomRef: any;
        const TestWrapper = () => {
            const ref = useRef<any>(null);
            useEffect(() => {
                roomRef = ref.current;
            }, []);
            return <RoomGameplay ref={ref} roomState={mockRoomState} sendMessage={vi.fn()} />;
        };

        render(<TestWrapper />);

        const { act } = await import("@testing-library/react");
        await act(async () => {
            roomRef.restartTimerAndMusic("test.mp3");
        });

        const { Howl } = await import("howler");
        const firstHowl = (Howl as any).mock.results[0].value;

        await act(async () => {
            roomRef.restartTimerAndMusic("test2.mp3");
        });
        expect(firstHowl.stop).toHaveBeenCalled();
        expect(firstHowl.unload).toHaveBeenCalled();

        await act(async () => {
            roomRef.stopTimerAndMusic();
        });
    });

    it("runs the timer", async () => {
        vi.useFakeTimers();
        let roomRef: any;
        const TestWrapper = () => {
            const ref = useRef<any>(null);
            useEffect(() => {
                roomRef = ref.current;
            }, []);
            return <RoomGameplay ref={ref} roomState={mockRoomState} sendMessage={vi.fn()} />;
        };
        const { container } = render(<TestWrapper />);

        const { act } = await import("@testing-library/react");
        await act(async () => {
            roomRef.restartTimerAndMusic("test.mp3");
        });

        await act(async () => {
            vi.advanceTimersByTime(1000);
        });

        const progressBar = container.querySelector(".bg-blue-500") as HTMLElement;
        expect(progressBar.style.width).toMatch(/3\.333/);

        vi.useRealTimers();
    });

    it("cleans up audio on unmount", async () => {
        const { Howl } = await import("howler");
        let roomRef: any;
        const TestWrapper = () => {
            const ref = useRef<any>(null);
            useEffect(() => {
                roomRef = ref.current;
            }, []);
            return <RoomGameplay ref={ref} roomState={mockRoomState} sendMessage={vi.fn()} />;
        };

        const { unmount } = render(<TestWrapper />);

        const { act } = await import("@testing-library/react");
        await act(async () => {
            roomRef.restartTimerAndMusic("test.mp3");
        });

        const lastHowlInstance = (Howl as any).mock.results[0].value;

        unmount();
        expect(lastHowlInstance.stop).toHaveBeenCalled();
        expect(lastHowlInstance.unload).toHaveBeenCalled();
    });

    it("renders leaderboard dialog and exercises sort", () => {
        const stateWithLeaderboard = { ...mockRoomState, leaderboardOpen: true };
        render(<RoomGameplay roomState={stateWithLeaderboard} sendMessage={vi.fn()} />);

        expect(screen.getByText("Leaderboard")).toBeInTheDocument();

        expect(screen.getAllByText("10 pts").length).toBeGreaterThanOrEqual(2);
        expect(screen.getAllByText("5 pts").length).toBeGreaterThanOrEqual(2);
    });
});
