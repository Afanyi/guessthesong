import type {
    ClientToServerMessage,
    ClientRoomState,
    ServerToClientMessage,
} from "@guessthesong/dto";
import { useEffect, useState, useRef } from "react";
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
    if (!roomId) {
        throw new Error("roomId must always be present in the URL");
    }

    const joinRoomLocationState = useLocation().state as RoomJoinLocationState;
    const wsToken = roomId === "test" ? "UNUSED" : joinRoomLocationState.wsToken;

    const [roomState, setRoomState] = useState<ClientRoomState | null>(null);
    const [sendMessage, setSendMessage] = useState<((msg: ClientToServerMessage) => void) | null>(
        null
    );
    const roomGameplayRef = useRef<RoomGameplayRef>(null);

    useEffect(() => {
        openWebsocket(`ws://localhost:3000/room/${roomId}/ws?token=${wsToken}`, (msg) => {
            console.log("Server sent WS message ", msg);
            if (msg.type === "startTimerAndMusic") {
                roomGameplayRef.current?.restartTimerAndMusic(msg.musicUrl);
            } else if (msg.type === "stopTimerAndMusic") {
                roomGameplayRef.current?.stopTimerAndMusic();
            } else if (msg.type === "roomState") {
                setRoomState(msg.roomState);
            } else {
                msg satisfies never;
            }
        }).then((x) => setSendMessage(() => x));
    }, [roomId, wsToken]);

    if (!sendMessage) return "Connecting to server...";
    if (!roomState) return "Waiting for initial game state...";
    if (roomState.state === "lobby") {
        return <RoomLobby sendMessage={sendMessage} roomState={roomState} />;
    } else if (roomState.state === "gameplay") {
        return (
            <RoomGameplay ref={roomGameplayRef} sendMessage={sendMessage} roomState={roomState} />
        );
    }
}
