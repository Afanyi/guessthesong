import { z } from "zod";

export const RoomSpec = z.object({
    name: z.string(),
    password: z.string().nullable().optional(),
    numberOfRounds: z.number(),
    roundTime: z.number(),
    ownerPlayerName: z.string(),
    playlistName: z.string(),
    pin: z.number(),
});
export type RoomSpec = z.infer<typeof RoomSpec>;

export const Room = RoomSpec.extend({
    id: z.string(),
    players: z.array(z.string()),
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
