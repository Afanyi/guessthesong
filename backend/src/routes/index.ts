import { listRooms } from "./list-rooms";
import { createRoom } from "./create-room";
import { joinRoom, JoinRoomError } from "./join-room";
import { leaderboard } from "./leaderboard";
import { handleRoomWebsocket } from "../websocket";
import { ClientMessage, CreateRoomRequest, JoinRoomRequest } from "@guessthesong/dto";
import { Application } from "express-ws";

export function makeRoutes(app: Application) {
    app.get("/room", async (_req, res) => {
        try {
            const rooms = await listRooms();
            res.json(rooms);
        } catch (error) {
            console.error("Error listing rooms:", error);
            res.status(500).json({ error: "Failed to list rooms" });
        }
    });

    app.post("/room", async (req, res) => {
        let parsed;
        try {
            parsed = CreateRoomRequest.parse(req.body);
        } catch {
            res.status(400).json({ error: "Invalid request" });
            return;
        }

        try {
            const dummyHostUserId = "00000000-0000-0000-0000-000000000000";
            const room = await createRoom(parsed, dummyHostUserId);
            res.json(room);
        } catch (error) {
            console.error("Error creating room:", error);
            res.status(500).json({ error: "Failed to create room" });
        }
    });

    app.post("/room/:id/player", async (req, res) => {
        let parsed;
        try {
            parsed = JoinRoomRequest.parse(req.body);
        } catch {
            res.status(400).json({ error: "Invalid request" });
            return;
        }
        
        try {
            const result = await joinRoom(parsed, req.params.id);
            res.json(result);
        } catch (error) {
            if (error instanceof JoinRoomError) {
                res.status(error.statusCode).json({ error: error.message });
            } else {
                console.error("Error joining room:", error);
                res.status(500).json({ error: "Failed to join room" });
            }
        }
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
