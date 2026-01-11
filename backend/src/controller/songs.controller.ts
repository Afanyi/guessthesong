import { Request, Response } from "express";
import { z } from "zod";

import { SongsRepository } from "../database/repository/songs.repository";
import { createSongsSchema, songsCategory } from "@guessthesong/dto";

const idSchema = z.string().uuid({
    message: "Invalid id format. Please provide a valid UUID.",
});

export class SongsController {
    constructor(private readonly songsRepository: SongsRepository) {}

    // POST /songs
    async createSong(req: Request, res: Response): Promise<void> {
        const dto = createSongsSchema.parse(req.body);

        const createdSong = await this.songsRepository.createSongs(dto);

        res.status(201).send({ song: createdSong });
    }

    // GET /songs/:id
    async getSongById(req: Request, res: Response): Promise<void> {
        const songId = idSchema.parse(req.params.id);

        const song = await this.songsRepository.getSongById(songId);
        if (!song) {
            res.status(404).json({ errors: ["Song not found"] });
            return;
        }

        res.status(200).send({ song });
    }

    /**
     * GET /rooms/:roomId/songs/random?category=Pop
     * Returns a random song in the given category that hasn't been used
     * in any round of the given room.
     */
    async getRandomUnusedSongForRoom(req: Request, res: Response): Promise<void> {
        const roomId = idSchema.parse(req.params.roomId);

        // category comes from query string: ?category=Pop
        const category = songsCategory.parse(req.query.category);

        const song = await this.songsRepository.getRandomUnusedSongForRoom(roomId, category);

        if (!song) {
            res.status(404).json({
                errors: ["No unused songs left for this category in this room"],
            });
            return;
        }

        res.status(200).send({ song });
    }
}
