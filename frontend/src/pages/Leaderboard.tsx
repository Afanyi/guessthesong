import { useEffect, useState } from "react";
import { fetchLeaderboard } from "../api/Leaderboard";
import type { LeaderboardEntry } from "@guessthesong/dto";

export function Leaderboard() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaderboard()
      .then(setRows)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading leaderboard…</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>User</th>
          <th>Won</th>
          <th>Played</th>
          <th>Score</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{row.position}</td>
            <td>{row.username}</td>
            <td>{row.gamesWon}</td>
            <td>{row.gamesPlayed}</td>
            <td>{row.totalScore}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
