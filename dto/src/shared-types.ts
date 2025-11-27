import { z } from "zod";

export const RoomSpec = z.object({
    id: z.number(),
    name: z.string(),
    theme: z.string(),
    password: z.string().nullable(),
    numberOfRounds: z.number(),
    numPlayers: z.number().optional(),
    roundTime: z.number(),
});
export type RoomSpec = Partial<z.infer<typeof RoomSpec>>;

export const Room = RoomSpec.extend({
    id: z.string(),
    players: z.array(z.string()),
});
export type Room = z.infer<typeof Room>;
