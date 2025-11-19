import { z } from "zod";

export const ListRoomsOutput = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    numPlayers: z.number(),
  })
);
export type ListRoomsOutput = z.infer<typeof ListRoomsOutput>;

export const CreateRoomInput = z.object({
  name: z.string(),
});
export type CreateRoomInput = z.infer<typeof CreateRoomInput>;

export const JoinRoomInput = z.object({
  playerName: z.string(),
});
export type JoinRoomInput = z.infer<typeof JoinRoomInput>;
