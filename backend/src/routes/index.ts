import { listRooms } from "./list-rooms";
import { Application } from "express";
import { createRoom } from "./create-room";
import { joinRoom } from "./join-room";
import { leaderboard } from "./leaderboard";

export function makeRoutes(app: Application) {
  app.get("/room", listRooms);
  app.post("/room", createRoom);
  app.post("/room/:id/join", joinRoom);
  app.get("/leaderboard", leaderboard);
}
