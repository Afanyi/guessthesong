import { z } from "zod";
import { Room } from "./shared";

// GET /room
export const ListRoomsResponse = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    numPlayers: z.number(),
  })
);
export type ListRoomsResponse = z.infer<typeof ListRoomsResponse>;

// POST /room
export const CreateRoomRequest = z.object({
  name: z.string(),
});
export type CreateRoomRequest = z.infer<typeof CreateRoomRequest>;
export const CreateRoomResponse = Room;
export type CreateRoomResponse = z.infer<typeof CreateRoomResponse>;

// PUT /room/:id
export const EditRoomRequest = z.object({
  name: z.string(),
});
export type EditRoomRequest = z.infer<typeof EditRoomRequest>;

// POST /room/:id/player
export const JoinRoomRequest = z.object({
  playerName: z.string(),
});
export type JoinRoomRequest = z.infer<typeof JoinRoomRequest>;
export const JoinRoomResponse = Room;
export type JoinRoomResponse = z.infer<typeof JoinRoomResponse>;

// GET /leaderboard
export const LeaderboardResponse = z.array(
  z.object({
    playerName: z.string(),
    gamesPlayed: z.number(),
  })
);
export type LeaderboardResponse = z.infer<typeof LeaderboardResponse>;
