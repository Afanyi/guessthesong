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
