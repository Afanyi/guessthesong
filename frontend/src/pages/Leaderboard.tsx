import { useEffect, useState } from "react";
import {
  leaderboardResponseSchema,
  type LeaderboardEntry,
} from "@guessthesong/dto";
import { UserAchievementsModal } from "./UserAchievements";

async function fetchLeaderboard() {
  const res = await fetch("/api/leaderboard");
  if (!res.ok) throw new Error("Failed to load leaderboard");
  return leaderboardResponseSchema.parse(await res.json());
}

export function Leaderboard() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  // modal state
  const [selectedUser, setSelectedUser] = useState<LeaderboardEntry | null>(null);

  useEffect(() => {
    fetchLeaderboard()
      .then(setRows)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div style={{ padding: 16 }}>
      <h1>Leaderboard</h1>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #ddd", textAlign: "left" }}>
            <th>#</th>
            <th>User</th>
            <th>Won</th>
            <th>Played</th>
            <th>Score</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((u) => (
            <tr
              key={u.id}
              onClick={() => setSelectedUser(u)}
              style={{
                cursor: "pointer",
                borderBottom: "1px solid #eee",
              }}
            >
              <td>{u.position}</td>
              <td style={{ textDecoration: "underline" }}>{u.username}</td>
              <td>{u.gamesWon}</td>
              <td>{u.gamesPlayed}</td>
              <td>{u.totalScore}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✅ Modal */}
      {selectedUser && (
        <UserAchievementsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}
