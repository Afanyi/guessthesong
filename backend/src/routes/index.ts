import { listRooms } from "./list-rooms";
import { createRoom } from "./create-room";
import { joinRoom } from "./join-room";
import { leaderboard } from "./leaderboard";
import { handleRoomWebsocket } from "../websocket";
import { ClientMessage, CreateRoomRequest, JoinRoomRequest } from "@guessthesong/dto";
import { Application } from "express-ws";

export function makeRoutes(app: Application) {
    app.get("/room", (_req, res) => {
        res.json(listRooms());
    });

    app.post("/room", (req, res) => {
        let parsed;
        try {
            parsed = CreateRoomRequest.parse(req.body);
        } catch {
            res.status(400).json({ error: "Invalid request" });
            return;
        }

        res.json(createRoom(parsed));
    });

    app.post("/room/:id/player", (req, res) => {
        let parsed;
        try {
            parsed = JoinRoomRequest.parse(req.body);
        } catch {
            res.status(400).json({ error: "Invalid request" });
            return;
        }
        res.json(joinRoom(parsed, req.params.id));
    });

    app.get("/leaderboard", (_req, res) => {
        res.json(leaderboard());
    });

    app.ws("/room/:id/ws", (ws, req) => {
        const roomId = req.params.id;
        const callback = handleRoomWebsocket(async (msg) => {
            await new Promise<void>((resolve, reject) => {
                ws.send(JSON.stringify(msg), (err) => (err ? reject(err) : resolve()));
            });
        }, roomId);
        ws.onmessage = (data) => {
            try {
                callback(ClientMessage.parse(JSON.parse(data.data.toString())));
            } catch (error) {
                console.error(`Invalid message from room ${roomId}:`, error);
            }
        };
    });
}
