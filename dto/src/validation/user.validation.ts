import { z } from 'zod';

export const selectUserSchema = z.object({
  id: z.string(),                
  username: z.string().min(3).max(256),
  email: z.string().email(),
  gamesWon: z.number().int(),
  gamesPlayed: z.number().int(),
  totalScore: z.number().int(),

  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const createUserSchema = z.object({
  username: z.string().min(3).max(256),
  email: z.string().email(),
  password: z.string().min(8),
});

export const updateUserSchema = z.object({
  username: z.string().min(3).max(256).optional(),
  email: z.string().email().optional(),
});

export type DbUser = z.infer<typeof selectUserSchema>;
export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;


export const leaderboardEntrySchema = selectUserSchema
  .pick({
    id: true,
    username: true,
    gamesWon: true,
    gamesPlayed: true,
    totalScore: true,
  })
  .extend({
    position: z.number().int().positive(),
  });

export const leaderboardResponseSchema = z.array(leaderboardEntrySchema);

export const leaderboardQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export type LeaderboardEntry = z.infer<typeof leaderboardEntrySchema>;
export type LeaderboardResponse = z.infer<typeof leaderboardResponseSchema>;
export type LeaderboardQuery = z.infer<typeof leaderboardQuerySchema>;

