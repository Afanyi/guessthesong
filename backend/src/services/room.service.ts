import { eq, and } from "drizzle-orm";

import type { Database } from "../database";
import { room } from "../database/schema/rooms.schema";
import {
    roomIdSchema,
    type EditRoomRequest,
    type GetRoomsResponse,
    type GetRoomResponse,
    type UpdateRoomResponse,
    type GetUserRoomsResponse,
} from "@guessthesong/dto";

export class RoomService {
    constructor(private readonly db: Database) {}

    async getRooms(): Promise<GetRoomsResponse> {
        const rooms = await this.db.query.room.findMany();
        return {
            rooms: rooms.map((r) => ({
                ...r,
                pin: r.pin ?? undefined,
            })),
        };
    }

    async getRoomById(roomId: string): Promise<GetRoomResponse> {
        const parsedId = roomIdSchema.parse(roomId);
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
        const parsedId = roomIdSchema.parse(roomId);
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
        const parsedId = roomIdSchema.parse(roomId);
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
            rooms: rooms.map((room) => ({
                ...room,
                pin: room.pin ?? undefined,
            })),
        };
    }
}
