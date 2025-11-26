import { z } from "zod";

export const Room = z.object({
  id: z.string(),
  name: z.string(),
  players: z.array(z.string()),
  theme: z.string(),
  password: z.string().nullable(),
  numberOfRounds: z.number(),
  roundTime: z.number(),
});
export type Room = z.infer<typeof Room>;
