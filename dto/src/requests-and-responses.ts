import { z } from "zod";
import { Room, RoomSpec } from "./shared-types.js";

// GET /room
export const ListRoomsResponse = z.array(Room);
export type ListRoomsResponse = z.infer<typeof ListRoomsResponse>;

// POST /room
export const CreateRoomRequest = RoomSpec;
export type CreateRoomRequest = z.infer<typeof CreateRoomRequest>;
export const CreateRoomResponse = Room;
export type CreateRoomResponse = z.infer<typeof CreateRoomResponse>;

// PUT /room/:id
export const EditRoomRequest = RoomSpec;
export type EditRoomRequest = z.infer<typeof EditRoomRequest>;

// POST /room/:id/player
export const JoinRoomRequest = z.object({
    playerName: z.string(),
    avatarEmoji: z.string(),
    password: z.string().optional(),
});
export type JoinRoomRequest = z.infer<typeof JoinRoomRequest>;
export const JoinRoomResponse = z.object({ wsToken: z.string() });
export type JoinRoomResponse = z.infer<typeof JoinRoomResponse>;

// GET /leaderboard
export const LeaderboardResponse = z.array(
    z.object({
        playerName: z.string(),
        gamesPlayed: z.number(),
    })
);
export type LeaderboardResponse = z.infer<typeof LeaderboardResponse>;
