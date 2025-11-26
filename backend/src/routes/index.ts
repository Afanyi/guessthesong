import { listRooms } from "./list-rooms";
import { createRoom } from "./create-room";
import { joinRoom } from "./join-room";
import { leaderboard } from "./leaderboard";
import { handleRoomWebsocket } from "../websocket";
import { CreateRoomRequest, JoinRoomRequest } from "dto";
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
    handleRoomWebsocket(ws, req.params.id);
  });
}
