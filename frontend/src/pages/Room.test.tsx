import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import React from "react";
import { Room } from "./Room";

// Mock child components
const MockRoomLobby = vi.fn().mockReturnValue(<div data-testid="room-lobby">Lobby</div>);
vi.mock("./RoomLobby", () => ({ RoomLobby: (props: any) => MockRoomLobby(props) }));

const MockRoomGameplay = vi
    .fn()
    .mockImplementation(({ roomState }) => (
        <div data-testid="room-gameplay">Gameplay: {roomState.state}</div>
    ));
vi.mock("./RoomGameplay", () => ({
    RoomGameplay: React.forwardRef((props, ref) => {
        React.useImperativeHandle(ref, () => ({
            restartTimerAndMusic: vi.fn(),
            stopTimerAndMusic: vi.fn(),
        }));
        return MockRoomGameplay(props);
    }),
}));

const wsInstances: MockWebSocket[] = [];
class MockWebSocket {
    onopen: any = null;
    onmessage: any = null;
    send = vi.fn();
    constructor(public url: string) {
        wsInstances.push(this);
        setTimeout(() => {
            if (this.onopen) this.onopen();
        }, 0);
    }
    triggerMessage(data: any) {
        if (this.onmessage) this.onmessage({ data: JSON.stringify(data) });
    }
}

describe("Room", () => {
    beforeEach(() => {
        wsInstances.length = 0;
        MockRoomLobby.mockClear();
        vi.stubGlobal("WebSocket", MockWebSocket);
        sessionStorage.clear();
        vi.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("connects and shows state when token is provided", async () => {
        const wsToken = "test-token";
        render(
            <MemoryRouter initialEntries={[{ pathname: "/rooms/123", state: { wsToken } }]}>
                <Routes>
                    <Route path="/rooms/:roomId" element={<Room />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByText(/Connecting to server.../i)).toBeInTheDocument();

        await waitFor(() => expect(wsInstances.length).toBeGreaterThan(0));
        const ws = wsInstances[0];

        // Initial state message
        await act(async () => {
            ws.triggerMessage({
                type: "roomState",
                roomState: { state: "lobby", players: [], chat: [] },
            });
        });

        expect(screen.getByTestId("room-lobby")).toBeInTheDocument();
    });

    it("loads token from sessionStorage if missing from location state", async () => {
        sessionStorage.setItem("wsToken:123", "stored-token");
        render(
            <MemoryRouter initialEntries={["/rooms/123"]}>
                <Routes>
                    <Route path="/rooms/:roomId" element={<Room />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => expect(wsInstances.length).toBeGreaterThan(0));
        expect(wsInstances[0].url).toContain("token=stored-token");
    });

    it("sends messages through WebSocket", async () => {
        const wsToken = "test-token";
        render(
            <MemoryRouter initialEntries={[{ pathname: "/rooms/123", state: { wsToken } }]}>
                <Routes>
                    <Route path="/rooms/:roomId" element={<Room />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => expect(wsInstances.length).toBeGreaterThan(0));
        const ws = wsInstances[0];

        // Trigger initial room state so it moves past "Waiting for initial game state..."
        await act(async () => {
            ws.triggerMessage({
                type: "roomState",
                roomState: { state: "lobby", players: [], chat: [] },
            });
        });

        // Now RoomLobby should be rendered with the sendMessage function
        let sendMessage: any;
        await waitFor(() => {
            const lastCall = MockRoomLobby.mock.calls.find((call) => call[0].sendMessage);
            expect(lastCall).toBeTruthy();
            sendMessage = lastCall![0].sendMessage;
        });

        await act(async () => {
            sendMessage({ type: "chat", text: "hi" });
        });

        expect(ws.send).toHaveBeenCalledWith(JSON.stringify({ type: "chat", text: "hi" }));
    });

    it("handles pending music url until gameplay is ready", async () => {
        const wsToken = "test-token";
        render(
            <MemoryRouter initialEntries={[{ pathname: "/rooms/123", state: { wsToken } }]}>
                <Routes>
                    <Route path="/rooms/:roomId" element={<Room />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => expect(wsInstances.length).toBeGreaterThan(0));
        const ws = wsInstances[0];

        await act(async () => {
            // Send start music BEFORE room state is set
            ws.triggerMessage({
                type: "startTimerAndMusic",
                musicUrl: "pending.mp3",
            });
        });

        await act(async () => {
            ws.triggerMessage({
                type: "roomState",
                roomState: {
                    state: "gameplay",
                    players: [],
                    chat: [],
                    options: { roundDurationSeconds: 30 },
                },
            });
        });

        expect(screen.getByTestId("room-gameplay")).toBeInTheDocument();
    });
});
