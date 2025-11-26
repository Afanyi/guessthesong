import { LeaderboardResponse } from "dto";
import { Request, Response } from "express";

export function leaderboard(_req: Request, res: Response) {
  const response: LeaderboardResponse = [
    { playerName: "player1", gamesPlayed: 15 },
    { playerName: "player2", gamesPlayed: 12 },
    { playerName: "player3", gamesPlayed: 9 },
  ];
  return res.json(response);
}
