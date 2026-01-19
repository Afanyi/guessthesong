import { Request, Response } from "express";
import { z } from "zod";

import { RoomRepository } from "../database/repository/room.repository";
import { createRoomSchema, updateRoomSchema } from "@guessthesong/dto";

const idSchema = z.string().uuid({
    message: "Invalid room id format. Please provide a valid UUID.",
});

export class RoomController {
    constructor(private readonly roomRepository: RoomRepository) {}

    // POST /rooms
    async createRoom(req: Request, res: Response): Promise<void> {
        // Ensure that the hostUserId is set from the authenticated user
        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }

        const dto = createRoomSchema.parse({ ...(req.body ?? {}), hostUserId: req.user.id });

        const createdRoom = await this.roomRepository.createRoom(dto);

        res.status(201).send({ room: createdRoom });
    }

    // GET /rooms
    async getRooms(_req: Request, res: Response): Promise<void> {
        const rooms = await this.roomRepository.getAllRooms();

        const normalizedRooms = rooms.map((r: any) => ({
            ...r,
            pin: r.pin ?? undefined,
        }));

        res.status(200).send({ rooms: normalizedRooms });
    }

    // GET /rooms/:id
    async getRoomById(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);

        const room = await this.roomRepository.getRoomById(roomId);
        if (!room) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        res.status(200).send({
            room: {
                ...room,
                pin: room.pin ?? undefined,
            },
        });
    }

    // PUT /rooms/:id
    async updateRoom(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);
        const dto = updateRoomSchema.parse(req.body);

        const existingRoom = await this.roomRepository.getRoomById(roomId);
        if (!existingRoom) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }
        const updatedRoom = await this.roomRepository.updateRoom(roomId, req.user.id, dto);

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

        const existingRoom = await this.roomRepository.getRoomById(roomId);
        if (!existingRoom) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }
        await this.roomRepository.deleteRoom(roomId, req.user.id);

        res.status(204).send({});
    }

    // GET /users/rooms
    async getRoomsByUser(req: Request, res: Response): Promise<void> {
        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }

        const rooms = await this.roomRepository.getRoomsByUserId(req.user.id);

        const normalizedRooms = rooms.map((room: any) => ({
            ...room,
            pin: room.pin ?? undefined,
        }));

        res.status(200).send({ rooms: normalizedRooms });
    }
}
