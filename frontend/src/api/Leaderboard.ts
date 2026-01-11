import { leaderboardResponseSchema } from "@guessthesong/dto";
import { routes } from "@/utils/routes";

export async function fetchLeaderboard() {
    const res = await fetch(routes.api.leaderboard);
    if (!res.ok) throw new Error("Failed to load leaderboard");
    return leaderboardResponseSchema.parse(await res.json());
}
