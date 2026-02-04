import { Request, Response } from "express";
import { z } from "zod";
import { SongsRepository } from "../database/repository/songs.repository";
import { RoomRepository } from "../database/repository/room.repository"; // you need this

import { RoundRepository } from "../database/repository/round.repository";
import { createRoundSchema } from "@guessthesong/dto";

const idSchema = z.string().uuid({
    message: "Invalid room id format. Please provide a valid UUID.",
});

export class RoundController {
    constructor(
        private readonly roundRepository: RoundRepository,
        private readonly roomsRepository: RoomRepository,
        private readonly songsRepository: SongsRepository
    ) {}

    async createRound(req: Request, res: Response): Promise<void> {
        const dto = createRoundSchema.parse(req.body);

        const room = await this.roomsRepository.getRoomById(dto.roomId);
        if (!room) {
            res.status(404).json({ errors: ["Room not found"] });
            return;
        }

        const song = await this.songsRepository.getRandomUnusedSongForRoom(
            dto.roomId,
            room.playlistId
        );

        if (!song) {
            res.status(404).json({
                errors: ["No unused songs left for this category in this room"],
            });
            return;
        }

        const createdRound = await this.roundRepository.createRound({
            roomId: dto.roomId,
            roundNumber: dto.roundNumber,
            songId: song.id,
        });

        res.status(201).send({ round: createdRound });
    }
    // GET /round/:id
    async getRoundById(req: Request, res: Response): Promise<void> {
        const roundId = idSchema.parse(req.params.id);

        const round = await this.roundRepository.getRoundById(roundId);
        if (!round) {
            res.status(404).json({ errors: ["Round not found"] });
            return;
        }

        res.status(200).send({ round });
    }

    // GET /rounds/:id/room
    async getRoundsOfRoomId(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.id);

        const rounds = await this.roundRepository.getAllRoundsOfRoom(roomId);

        res.status(200).send({ rounds });
    }
}
