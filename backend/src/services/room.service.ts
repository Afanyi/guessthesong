import { z } from "zod";
import { eq, and } from "drizzle-orm";

import type { Database } from "../database";
import { room } from "../database/schema/rooms.schema";
import type { EditRoomRequest } from "@guessthesong/dto";

export interface RoomData {
    id: string;
    hostUserId: string;
    name: string;
    roomCode: string;
    pin?: string;
    roomStatus: string;
    numberOfRounds: number;
    category: string;
    roundDurationSeconds: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface GetRoomsResponse {
    rooms: RoomData[];
}

export interface GetRoomResponse {
    room: RoomData;
}

export interface UpdateRoomResponse {
    room: RoomData;
}

export interface GetUserRoomsResponse {
    rooms: RoomData[];
}

const idSchema = z.string().uuid({
    message: "Invalid room id format. Please provide a valid UUID.",
});

export class RoomService {
    constructor(private readonly db: Database) {}

    async getRooms(): Promise<GetRoomsResponse> {
        const rooms = await this.db.query.room.findMany();
        return {
            rooms: rooms.map((r: any) => ({
                ...r,
                pin: r.pin ?? undefined,
            })),
        };
    }

    async getRoomById(roomId: string): Promise<GetRoomResponse> {
        const parsedId = idSchema.parse(roomId);
        const room_data = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, parsedId),
        });

        if (!room_data) {
            throw new Error("Room not found");
        }

        return {
            room: {
                ...room_data,
                pin: room_data.pin ?? undefined,
            },
        };
    }

    async updateRoom(
        roomId: string,
        userId: string,
        dto: EditRoomRequest
    ): Promise<UpdateRoomResponse> {
        const parsedId = idSchema.parse(roomId);
        const existingRoom = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, parsedId),
        });

        if (!existingRoom) {
            throw new Error("Room not found");
        }

        if (existingRoom.hostUserId !== userId) {
            throw new Error("Unauthorized");
        }

        const [updatedRoom] = await this.db
            .update(room)
            .set(dto)
            .where(and(eq(room.id, parsedId), eq(room.hostUserId, userId)))
            .returning();

        return {
            room: {
                ...updatedRoom,
                pin: updatedRoom?.pin ?? undefined,
            },
        };
    }

    async deleteRoom(roomId: string, userId: string): Promise<void> {
        const parsedId = idSchema.parse(roomId);
        const existingRoom = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, parsedId),
        });

        if (!existingRoom) {
            throw new Error("Room not found");
        }

        if (existingRoom.hostUserId !== userId) {
            throw new Error("Unauthorized");
        }

        await this.db
            .delete(room)
            .where(and(eq(room.id, parsedId), eq(room.hostUserId, userId)))
            .returning();
    }

    async getRoomsByUser(userId: string): Promise<GetUserRoomsResponse> {
        const rooms = await this.db.query.room.findMany({
            where: (room, { eq }) => eq(room.hostUserId, userId),
        });

        return {
            rooms: rooms.map((room: any) => ({
                ...room,
                pin: room.pin ?? undefined,
            })),
        };
    }
}
