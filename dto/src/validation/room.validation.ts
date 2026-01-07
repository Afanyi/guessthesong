import { z } from "zod";

const roomStatusEnum = z.enum(["open", "closed", "running", "preparing"]);

export const categoryEnum = z.enum(["Pop", "Hip-Hop", "Rock", "R&B", "Country", "German"]);

export const selectRoomSchema = z.object({
    id: z.string(),
    hostUserId: z.string(),
    name: z.string().min(3).max(128),
    roomCode: z.number().int(),

    pin: z.number().int().max(9999),

    roomStatus: roomStatusEnum,
    roundCount: z.number().int(),
    category: categoryEnum,
    roundDurationSeconds: z.number().int(),

    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
    password: z.string().optional(),
});

export const createRoomSchema = z.object({
    hostUserId: z.string(),
    name: z.string().min(3).max(128),
    roomCode: z.number(),

    pin: z.number().int().max(9999),

    roomStatus: roomStatusEnum.default("open"),
    roundCount: z.number().int().default(10),
    category: categoryEnum,
    roundDurationSeconds: z.number().int().optional().default(60),

    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
});

export const updateRoomSchema = z.object({
    name: z.string().min(3).max(128).optional(),
    roomStatus: roomStatusEnum.optional(),
    category: categoryEnum.optional(),
    roundCount: z.number().int().optional(),
    roundDurationSeconds: z.number().int().min(5).max(3600).optional(),

    pin: z.number().int().max(9999).optional(),
});

export type DbRoom = z.infer<typeof selectRoomSchema>;
export type CreateRoom = z.infer<typeof createRoomSchema>;
export type UpdateRoom = z.infer<typeof updateRoomSchema>;
export type Category = z.infer<typeof categoryEnum>;
export type RoomStatus = z.infer<typeof roomStatusEnum>;

// Response wrappers
export const roomResponseSchema = z.object({
    room: selectRoomSchema,
});

export const roomsResponseSchema = z.object({
    rooms: z.array(selectRoomSchema),
});

export type RoomResponse = z.infer<typeof roomResponseSchema>;
export type RoomsResponse = z.infer<typeof roomsResponseSchema>;
