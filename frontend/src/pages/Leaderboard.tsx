import { useEffect, useState } from "react";
import { type LeaderboardEntry } from "@guessthesong/dto";
import { UserAchievementsModal } from "./UserAchievements";

import { dicebearUrl } from "../lib/avatar";

import { fetchLeaderboard } from "../api/Leaderboard";

export function Leaderboard() {
    const [rows, setRows] = useState<LeaderboardEntry[]>([]);
    const [error, setError] = useState<string | null>(null);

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
                                transition: "background 150ms ease",
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = "#f9fafb";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = "transparent";
                            }}
                        >
                            <td>{u.position}</td>
                            <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <img
                                        src={dicebearUrl(u.avatarStyle, u.avatarSeed)}
                                        alt={`${u.username} avatar`}
                                        width={36}
                                        height={36}
                                        loading="lazy"
                                        style={{
                                            borderRadius: "50%",
                                            background: "#f3f4f6",
                                            border: "2px solid #e5e7eb",
                                            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                                            flex: "0 0 auto",
                                        }}
                                    />

                                    <span style={{ textDecoration: "underline" }}>
                                        {u.username}
                                    </span>
                                </div>
                            </td>

                            <td>{u.gamesWon}</td>
                            <td>{u.gamesPlayed}</td>
                            <td>{u.totalScore}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* ✅ Modal */}
            {selectedUser && (
                <UserAchievementsModal user={selectedUser} onClose={() => setSelectedUser(null)} />
            )}
        </div>
    );
}
