import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { RoomLobby } from "./RoomLobby";

const mockRoomState: any = {
    chat: [],
    players: [],
    game: {
        currentRound: 0,
        totalRounds: 5,
        status: "LOBBY",
        players: [],
    },
};

describe("RoomLobby", () => {
    it("renders empty chat message", () => {
        render(<RoomLobby sendMessage={vi.fn()} roomState={mockRoomState} />);
        expect(screen.getByText(/No messages yet/i)).toBeInTheDocument();
    });

    it("renders chat messages", () => {
        const stateWithChat = {
            ...mockRoomState,
            chat: [{ author: "Alice", text: "Hello!" }],
        };
        render(<RoomLobby sendMessage={vi.fn()} roomState={stateWithChat} />);
        expect(screen.getByText("Alice:")).toBeInTheDocument();
        expect(screen.getByText("Hello!")).toBeInTheDocument();
    });

    it("calls sendMessage when chat is submitted", () => {
        const sendMessage = vi.fn();
        render(<RoomLobby sendMessage={sendMessage} roomState={mockRoomState} />);

        const input = screen.getByPlaceholderText(/Type your message.../i);
        fireEvent.change(input, { target: { value: "Test Message" } });

        const sendButton = screen.getByText("Send");
        fireEvent.click(sendButton);

        expect(sendMessage).toHaveBeenCalledWith({
            type: "chat",
            text: "Test Message",
        });
    });

    it("calls sendMessage when Enter is pressed", () => {
        const sendMessage = vi.fn();
        render(<RoomLobby sendMessage={sendMessage} roomState={mockRoomState} />);

        const input = screen.getByPlaceholderText(/Type your message.../i);
        fireEvent.change(input, { target: { value: "Test Message" } });
        fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

        expect(sendMessage).toHaveBeenCalledWith({
            type: "chat",
            text: "Test Message",
        });
    });

    it("calls sendMessage when Start Game is clicked", () => {
        const sendMessage = vi.fn();
        render(<RoomLobby sendMessage={sendMessage} roomState={mockRoomState} />);

        const startButton = screen.getByText("Start Game");
        fireEvent.click(startButton);

        expect(sendMessage).toHaveBeenCalledWith({
            type: "start",
        });
    });
});
