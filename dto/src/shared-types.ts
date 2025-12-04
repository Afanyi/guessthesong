import { z } from "zod";

export const RoomSpec = z.object({
    name: z.string(),
    theme: z.string(),
    password: z.string().nullable(),
    numberOfRounds: z.number(),
    roundTime: z.number(),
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