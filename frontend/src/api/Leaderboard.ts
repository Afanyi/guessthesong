import { leaderboardResponseSchema } from "@guessthesong/dto";

export async function fetchLeaderboard(
  limit = 20,
  offset = 0
) {
  const res = await fetch(
    `/api/leaderboard?limit=${limit}&offset=${offset}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch leaderboard");
  }

  const json = await res.json();

  return leaderboardResponseSchema.parse(json);
}
