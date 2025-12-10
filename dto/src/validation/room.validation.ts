import { z } from 'zod';

const roomStatusEnum = z.enum([
  'open',
  'closed',
  'running',
  'preparing',
]);

export const selectRoomSchema = z.object({
  id: z.string(),                         
  hostUserId: z.string(),
  name: z.string().min(3).max(128),
  roomCode: z.number().int(),
  pin: z.number().int().max(9999).optional(), 
  roomStatus: roomStatusEnum,
  roundCount: z.number().int(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const createRoomSchema = z.object({
  hostUserId: z.string(),                
  name: z.string().min(3).max(128),
  roomCode: z.number(),
  pin: z.number().int().max(9999),
  roomStatus: roomStatusEnum.default('open'),
  roundCount: z.number().int().default(10),

  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const updateRoomSchema = z.object({                
  name: z.string().min(3).max(128).optional(),
  roomStatus: roomStatusEnum.optional(),
  roundCount: z.number().int().optional(),
});


export type DbRoom = z.infer<typeof selectRoomSchema>
export type CreateRoom = z.infer<typeof createRoomSchema>;
export type UpdateRoom = z.infer<typeof updateRoomSchema>;
