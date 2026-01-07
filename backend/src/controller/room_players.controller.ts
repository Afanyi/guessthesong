import { Request, Response } from "express";
import { z } from "zod";

import { ParticipantRepository } from "../database/repository/room_players.repository";
import { createParticipantSchema, updateParticipantSchema } from "@guessthesong/dto";

const roomIdSchema = z.string().uuid({
    message: "Invalid room id format. Please provide a valid UUID.",
});

const userIdSchema = z.string().uuid({
    message: "Invalid user id format. Please provide a valid UUID.",
});

export class ParticipantController {
    constructor(private readonly participantRepository: ParticipantRepository) {}

    // POST /participants
    async createParticipant(req: Request, res: Response): Promise<void> {
        const dto = createParticipantSchema.parse(req.body);

        const existing = await this.participantRepository.getParticipant(dto.roomId, dto.userId);

        if (existing) {
            res.status(409).json({ errors: ["Participant already exists in this room"] });
            return;
        }

        const created = await this.participantRepository.createParticipant(dto);

        res.status(201).send({ participant: created });
    }

    // GET /rooms/:roomId/participants
    async getParticipantsByRoom(req: Request, res: Response): Promise<void> {
        const roomId = roomIdSchema.parse(req.params.roomId);

        const participants = await this.participantRepository.getParticipantsByRoom(roomId);

        res.status(200).send({ participants });
    }

    // GET /rooms/:roomId/participants/:userId
    async getParticipant(req: Request, res: Response): Promise<void> {
        const roomId = roomIdSchema.parse(req.params.roomId);
        const userId = userIdSchema.parse(req.params.userId);

        const participant = await this.participantRepository.getParticipant(roomId, userId);
        if (!participant) {
            res.status(404).json({ errors: ["Participant not found"] });
            return;
        }

        res.status(200).send({ participant });
    }

    // PATCH /rooms/:roomId/participants/:userId
    async updateParticipant(req: Request, res: Response): Promise<void> {
        const roomId = roomIdSchema.parse(req.params.roomId);
        const userId = userIdSchema.parse(req.params.userId);

        const dto = updateParticipantSchema.parse(req.body);

        const existing = await this.participantRepository.getParticipant(roomId, userId);
        if (!existing) {
            res.status(404).json({ errors: ["Participant not found"] });
            return;
        }

        const updated = await this.participantRepository.updateParticipant(roomId, userId, dto);

        res.status(200).send({ participant: updated });
    }

    // DELETE /rooms/:roomId/participants/:userId
    async deleteParticipant(req: Request, res: Response): Promise<void> {
        const roomId = roomIdSchema.parse(req.params.roomId);
        const userId = userIdSchema.parse(req.params.userId);

        const existing = await this.participantRepository.getParticipant(roomId, userId);
        if (!existing) {
            res.status(404).json({ errors: ["Participant not found"] });
            return;
        }

        await this.participantRepository.deleteParticipant(roomId, userId);

        res.sendStatus(204);
    }
}
