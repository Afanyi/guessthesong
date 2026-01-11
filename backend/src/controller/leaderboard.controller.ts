import type { Request, Response } from "express";
import { UserRepository } from "../database/repository/user.repository";
import {
    leaderboardQuerySchema,
    leaderboardResponseSchema,
    type LeaderboardResponse,
} from "@guessthesong/dto";

export class LeaderboardController {
    constructor(private readonly userRepo: UserRepository) {}

    async getLeaderboard(req: Request, res: Response) {
        try {
            const { limit, offset } = leaderboardQuerySchema.parse(req.query);

            const data = await this.userRepo.getLeaderboard(limit, offset);

            const parsed: LeaderboardResponse = leaderboardResponseSchema.parse(data);

            return res.json(parsed);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Failed to load leaderboard" });
        }
    }
}
