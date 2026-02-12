import { useEffect, useState, useRef, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";

import type {
    ClientToServerMessage,
    ClientRoomState,
    ServerToClientMessage,
} from "@guessthesong/dto";
import { RoomGameplay, type RoomGameplayRef } from "./RoomGameplay";
import { RoomLobby } from "./RoomLobby";

export type RoomJoinLocationState = {
    wsToken: string;
};

async function openWebsocket(
    url: string,
    onMessage: (msg: ServerToClientMessage) => void
): Promise<(msg: ClientToServerMessage) => void> {
    const ws = new WebSocket(url);

    await new Promise((resolve) => {
        ws.onopen = resolve;
    });

    ws.onmessage = (event) => {
        onMessage(JSON.parse(event.data) as ServerToClientMessage);
    };

    return (msg: ClientToServerMessage) => {
        console.log(msg);
        ws.send(JSON.stringify(msg));
    };
}

export function Room() {
    const { roomId } = useParams();
    const location = useLocation();

    const roomGameplayRef = useRef<RoomGameplayRef>(null);
    const pendingMusicUrlRef = useRef<string | null>(null);

    const [roomState, setRoomState] = useState<ClientRoomState | null>(null);
    const [sendMessage, setSendMessage] = useState<((msg: ClientToServerMessage) => void) | null>(
        null
    );

    const wsToken = useMemo(() => {
        if (!roomId) return null;

        const stateToken = (location.state as RoomJoinLocationState | null)?.wsToken;
        if (stateToken) return stateToken;

        const stored = sessionStorage.getItem(`wsToken:${roomId}`);
        return stored ?? null;
    }, [location.state, roomId]);

    // Open WebSocket connection and handle incoming messages
    useEffect(() => {
        if (!roomId || !wsToken) return;

        const baseUrl = `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}`;
        openWebsocket(`${baseUrl}/api/rooms/${roomId}/ws?token=${wsToken}`, (msg) => {
            console.log("Server sent WS message ", msg);
            if (msg.type === "startTimerAndMusic") {
                if (roomGameplayRef.current) {
                    roomGameplayRef.current.restartTimerAndMusic(msg.musicUrl);
                } else {
                    pendingMusicUrlRef.current = msg.musicUrl;
                }
            } else if (msg.type === "stopTimerAndMusic") {
                roomGameplayRef.current?.stopTimerAndMusic();
            } else if (msg.type === "roomState") {
                setRoomState(msg.roomState);
            }
        }).then((send) => setSendMessage(() => send));
    }, [roomId, wsToken]);

    // Handle pending music URL when room state changes to gameplay (fixes song start timing issue)
    useEffect(() => {
        if (!pendingMusicUrlRef.current) return;
        if (roomState?.state !== "gameplay") return;
        if (!roomGameplayRef.current) return;

        roomGameplayRef.current.restartTimerAndMusic(pendingMusicUrlRef.current);
        pendingMusicUrlRef.current = null;
    }, [roomState]);

    if (!roomId) return "Missing roomId";
    if (!wsToken) return "Missing wsToken. Please re-join the room from the Home page.";
    if (!sendMessage) return "Connecting to server...";
    if (!roomState) return "Waiting for initial game state...";

    if (roomState.state === "lobby") {
        return <RoomLobby sendMessage={sendMessage} roomState={roomState} />;
    }

    if (roomState.state === "gameplay") {
        return (
            <RoomGameplay ref={roomGameplayRef} sendMessage={sendMessage} roomState={roomState} />
        );
    }

    return null;
}
