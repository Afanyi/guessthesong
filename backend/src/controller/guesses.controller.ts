import { Request, Response } from "express";
import { z } from "zod";

import { GuessRepository } from "../database/repository/guesses.repository";
import { createGuessSchema, updateGuessSchema } from "@guessthesong/dto";

const idSchema = z.string().uuid({
    message: "Invalid id format. Please provide a valid UUID.",
});

const roundIdSchema = z.string().uuid({
    message: "Invalid round id format. Please provide a valid UUID.",
});

const userIdSchema = z.string().uuid({
    message: "Invalid user id format. Please provide a valid UUID.",
});

export class GuessController {
    constructor(private readonly guessRepository: GuessRepository) {}

    // POST /guesses
    async createGuess(req: Request, res: Response): Promise<void> {
        const dto = createGuessSchema.parse(req.body);

        const existing = await this.guessRepository.getGuessByRoundUser(dto.roundId, dto.userId);

        if (existing) {
            res.status(409).json({ errors: ["User already guessed in this round"] });
            return;
        }

        const created = await this.guessRepository.createGuess(dto);

        res.status(201).send({ guess: created });
    }

    // GET /rounds/:roundId/guesses
    async getGuessesByRound(req: Request, res: Response): Promise<void> {
        const roundId = roundIdSchema.parse(req.params.roundId);

        const guesses = await this.guessRepository.getGuessesByRound(roundId);

        res.status(200).send({ guesses });
    }

    // GET /rounds/:roundId/guesses/:userId
    async getGuessByRoundUser(req: Request, res: Response): Promise<void> {
        const roundId = roundIdSchema.parse(req.params.roundId);
        const userId = userIdSchema.parse(req.params.userId);

        const guess = await this.guessRepository.getGuessByRoundUser(roundId, userId);

        if (!guess) {
            res.status(404).json({ errors: ["Guess not found"] });
            return;
        }

        res.status(200).send({ guess });
    }

    // GET /guesses/:id
    async getGuessById(req: Request, res: Response): Promise<void> {
        const id = idSchema.parse(req.params.id);

        const guess = await this.guessRepository.getGuessById(id);

        if (!guess) {
            res.status(404).json({ errors: ["Guess not found"] });
            return;
        }

        res.status(200).send({ guess });
    }

    // PATCH /guesses/:id
    async updateGuess(req: Request, res: Response): Promise<void> {
        const id = idSchema.parse(req.params.id);
        const dto = updateGuessSchema.parse(req.body);

        const existing = await this.guessRepository.getGuessById(id);
        if (!existing) {
            res.status(404).json({ errors: ["Guess not found"] });
            return;
        }

        const updated = await this.guessRepository.updateGuess(id, dto);

        res.status(200).send({ guess: updated });
    }

    // DELETE /guesses/:id
    async deleteGuess(req: Request, res: Response): Promise<void> {
        const id = idSchema.parse(req.params.id);

        const existing = await this.guessRepository.getGuessById(id);
        if (!existing) {
            res.status(404).json({ errors: ["Guess not found"] });
            return;
        }

        await this.guessRepository.deleteGuess(id);

        res.status(204).send({});
    }

    // DELETE /rounds/:roundId/guesses/:userId
    async deleteGuessByRoundUser(req: Request, res: Response): Promise<void> {
        const roundId = roundIdSchema.parse(req.params.roundId);
        const userId = userIdSchema.parse(req.params.userId);

        const existing = await this.guessRepository.getGuessByRoundUser(roundId, userId);
        if (!existing) {
            res.status(404).json({ errors: ["Guess not found"] });
            return;
        }

        await this.guessRepository.deleteGuessByRoundUser(roundId, userId);

        res.status(204).send({});
    }
}
