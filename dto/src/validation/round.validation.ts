import { z } from 'zod';

export const selectRoundSchema = z.object({
  id: z.string(),                         
  roomId: z.string(),
  songId: z.string(), 
  roundNumber: z.number().int(),
});

export const createRoundSchema = z.object({
  roomId: z.string(),
  songId: z.string(), 
  roundNumber: z.number().int(),

  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type DbRound = z.infer<typeof selectRoundSchema>
export type CreateRound = z.infer<typeof createRoundSchema>;