import { Request, Response } from "express";
import { z } from "zod";
import { eq, and } from "drizzle-orm";

import type { Database } from "../database";
import { room } from "../database/schema/rooms.schema";
import type { EditRoomRequest } from "@guessthesong/dto";

const idSchema = z.string().uuid({
    message: "Invalid room id format. Please provide a valid UUID.",
});

export class RoomController {
    constructor(private readonly db: Database) {}

    // GET /rooms
    async getRooms(_req: Request, res: Response): Promise<void> {
        const rooms = await this.db.query.room.findMany();

        const normalizedRooms = rooms.map((r: any) => ({
            ...r,
            pin: r.pin ?? undefined,
        }));

        res.status(200).send({ rooms: normalizedRooms });
    }

    // GET /rooms/:id
    async getRoomById(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);

        const room_data = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, roomId),
        });

        if (!room_data) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        res.status(200).send({
            room: {
                ...room_data,
                pin: room_data.pin ?? undefined,
            },
        });
    }

    // PUT /rooms/:id
    async updateRoom(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);
        const dto: EditRoomRequest = req.body;

        const existingRoom = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, roomId),
        });

        if (!existingRoom) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }

        const [updatedRoom] = await this.db
            .update(room)
            .set(dto)
            .where(and(eq(room.id, roomId), eq(room.hostUserId, req.user.id)))
            .returning();

        res.status(200).send({
            room: {
                ...updatedRoom,
                pin: updatedRoom?.pin ?? undefined,
            },
        });
    }

    // DELETE /rooms/:id
    async deleteRoom(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);

        const existingRoom = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, roomId),
        });

        if (!existingRoom) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }

        await this.db
            .delete(room)
            .where(and(eq(room.id, roomId), eq(room.hostUserId, req.user.id)))
            .returning();

        res.status(204).send({});
    }

    // GET /users/rooms
    async getRoomsByUser(req: Request, res: Response): Promise<void> {
        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }

        const rooms = await this.db.query.room.findMany({
            where: (room, { eq }) => eq(room.hostUserId, req.user!.id),
        });

        const normalizedRooms = rooms.map((room: any) => ({
            ...room,
            pin: room.pin ?? undefined,
        }));

        res.status(200).send({ rooms: normalizedRooms });
    }
}
