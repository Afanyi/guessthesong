import WebSocket from "ws";
import { ClientToServerMessage, JoinRoomRequest } from "@guessthesong/dto";
import { ROOMS, TEST_ROOM } from "src/gameplay/room-flow";
import jws from "jws";

export function acceptConnection(ws: WebSocket.WebSocket, roomId: string, tokenRaw: unknown) {
    console.log(`Accepted connection to room ${roomId} with token ${tokenRaw}`);
    let room;
    let playerName;
    if (roomId === "test") {
        room = TEST_ROOM;
        playerName = "dummy name";
    } else {
        room = ROOMS[roomId];

        if (typeof tokenRaw !== "string") {
            throw new Error("missing token");
        }
        const token = jws.decode(tokenRaw);
        if (token === null) {
            throw new Error("invalid token");
        }
        playerName = (JSON.parse(token.payload) as JoinRoomRequest).playerName;
    }

    room.setPlayerWebsocket(playerName, async (msg) => {
        console.log("Sending message to player ", playerName, msg);
        await new Promise<void>((resolve, reject) => {
            ws.send(JSON.stringify(msg), (err) => (err ? reject(err) : resolve()));
        });
    });
    ws.onmessage = (data) => {
        let msg: ClientToServerMessage;
        try {
            msg = ClientToServerMessage.parse(JSON.parse(data.data.toString()));
        } catch (error) {
            console.error(`Invalid message from room ${roomId}:`, error);
            return;
        }

        if (msg.type === "chat") {
            room.processChatMessage(playerName, msg.text);
        } else if (msg.type === "reaction") {
            room.processReactionClicked(playerName, msg.emoji);
        } else if (msg.type === "start") {
            room.processStartClicked(playerName);
        } else if (msg.type === "stop") {
            room.processStopClicked(playerName);
        } else if (msg.type === "skip") {
            room.processSkipClicked(playerName);
        } else if (msg.type === "configure") {
            room.processConfigureRoom(playerName);
        } else {
            msg satisfies never;
        }
    };
}
