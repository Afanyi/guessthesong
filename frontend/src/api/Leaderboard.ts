import { leaderboardResponseSchema } from "@guessthesong/dto";

export async function fetchLeaderboard() {
    const res = await fetch("/api/leaderboard");
    if (!res.ok) throw new Error("Failed to load leaderboard");
    return leaderboardResponseSchema.parse(await res.json());
}
