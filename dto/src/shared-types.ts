import { z } from "zod";

export const RoomSpec = z.object({
    hostUserId: z.string(),
    name: z.string(),
    pin: z.number().nullable(),
    numberOfRounds: z.number(),
    playlistId: z.string(),
    roundDurationSeconds: z.number(),
});
export type RoomSpec = z.infer<typeof RoomSpec>;

export const Room = RoomSpec.extend({
    id: z.string(),
    roomStatus: z.string(),
    playlistName: z.string(),
});
export type Room = z.infer<typeof Room>;

export const RoomListItem = z.object({
    id: z.number(),
    name: z.string(),
    numPlayers: z.number(),
});
export type RoomListItem = z.infer<typeof RoomListItem>;

export const Playlist = z.enum(["christmas", "pop", "meme"]);
export type Playlist = z.infer<typeof Playlist>;
