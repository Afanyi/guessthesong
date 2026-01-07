import type {
    ClientToServerMessage,
    ClientRoomState,
    ServerToClientMessage,
} from "@guessthesong/dto";
import { useEffect, useState, useRef, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import { RoomLobby } from "./RoomLobby";
import { RoomGameplay, type RoomGameplayRef } from "./RoomGameplay";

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

    useEffect(() => {
        if (!roomId || !wsToken) return;

        openWebsocket(`ws://localhost:3000/api/rooms/${roomId}/ws?token=${wsToken}`, (msg) => {
            console.log("Server sent WS message ", msg);
            if (msg.type === "startTimerAndMusic") {
                roomGameplayRef.current?.restartTimerAndMusic(msg.musicUrl);
            } else if (msg.type === "stopTimerAndMusic") {
                roomGameplayRef.current?.stopTimerAndMusic();
            } else if (msg.type === "roomState") {
                setRoomState(msg.roomState);
            }
        }).then((send) => setSendMessage(() => send));
    }, [roomId, wsToken]);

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
