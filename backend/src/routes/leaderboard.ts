import { LeaderboardResponse } from "@guessthesong/dto";

export function leaderboard(): LeaderboardResponse {
    const response: LeaderboardResponse = [
        { playerName: "player1", gamesPlayed: 15 },
        { playerName: "player2", gamesPlayed: 12 },
        { playerName: "player3", gamesPlayed: 9 },
    ];
    return response;
}
