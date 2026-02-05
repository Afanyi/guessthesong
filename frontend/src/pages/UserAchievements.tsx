import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import {
    selectAchievementSchema,
    selectUserAchievementSchema,
    type LeaderboardEntry,
} from "@guessthesong/dto";
import { useApiRequest } from "@/hooks/useApiRequest";

type Achievement = z.infer<typeof selectAchievementSchema>;
type UserAchievement = z.infer<typeof selectUserAchievementSchema>;

export function UserAchievementsModal({
    user,
    onClose,
}: {
    user: LeaderboardEntry;
    onClose: () => void;
}) {
    const { apiRequest } = useApiRequest();
    const [all, setAll] = useState<Achievement[]>([]);
    const [unlocked, setUnlocked] = useState<UserAchievement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);

        Promise.all([
            apiRequest<never, { achievements: Achievement[] }>("/achievements", "GET"),
            apiRequest<never, { userAchievements: UserAchievement[] }>(
                `/users/${user.id}/achievements`,
                "GET"
            ),
        ])
            .then(([{ achievements }, { userAchievements }]) => {
                setAll(achievements);
                setUnlocked(userAchievements);
            })
            .finally(() => setLoading(false));
    }, [user.id]);

    const unlockedSet = useMemo(() => new Set(unlocked.map((x) => x.achievementId)), [unlocked]);

    const achievementPoints = useMemo(() => {
        return all.reduce((sum, a) => (unlockedSet.has(a.id) ? sum + a.points : sum), 0);
    }, [all, unlockedSet]);

    //  sort unlocked first
    const sortedAchievements = useMemo(() => {
        const copy = [...all];
        copy.sort((a, b) => {
            const au = unlockedSet.has(a.id) ? 0 : 1;
            const bu = unlockedSet.has(b.id) ? 0 : 1;
            if (au !== bu) return au - bu;
            // secondary sort: higher points first (optional)
            return b.points - a.points;
        });
        return copy;
    }, [all, unlockedSet]);

    function getCurrentValue(metric: Achievement["metric"]) {
        if (metric === "wins") return user.gamesWon;
        if (metric === "played") return user.gamesPlayed;
        return user.totalScore; // score
    }

    function formatProgress(a: Achievement) {
        const current = getCurrentValue(a.metric);
        const target = a.threshold;

        const capped = Math.min(current, target);
        return `${capped} / ${target}`;
    }

    function progressPercent(a: Achievement) {
        const current = getCurrentValue(a.metric);
        const target = a.threshold;
        if (target <= 0) return 100;
        return Math.max(0, Math.min(100, (current / target) * 100));
    }

    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
                zIndex: 9999,
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: "min(760px, 100%)",
                    background: "white",
                    borderRadius: 12,
                    padding: 16,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
                    maxHeight: "85vh",
                    overflow: "auto",
                }}
            >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <img
                                src={`https://api.dicebear.com/9.x/${encodeURIComponent(
                                    user.avatarStyle
                                )}/svg?seed=${encodeURIComponent(user.avatarSeed)}`}
                                alt="avatar"
                                width={44}
                                height={44}
                                style={{ borderRadius: 999 }}
                            />
                            <div>
                                <h2 style={{ margin: 0 }}>{user.username}</h2>
                                <div style={{ color: "#666", fontSize: 12 }}>
                                    Achievements are calculated from wins/played/score
                                </div>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ height: 32 }}>
                        ✕
                    </button>
                </div>

                {loading && <div style={{ marginTop: 10 }}>Loading...</div>}

                {!loading && (
                    <>
                        <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
                            <Stat label="Won" value={user.gamesWon} />
                            <Stat label="Played" value={user.gamesPlayed} />
                            <Stat label="Score" value={user.totalScore} />
                            <Stat label="Achievement Points" value={achievementPoints} />
                        </div>

                        <h3 style={{ marginTop: 16 }}>Achievements</h3>

                        <div style={{ display: "grid", gap: 10 }}>
                            {sortedAchievements.map((a) => {
                                const isUnlocked = unlockedSet.has(a.id);
                                const percent = progressPercent(a);

                                return (
                                    <div
                                        key={a.id}
                                        style={{
                                            border: "1px solid #eee",
                                            borderRadius: 10,
                                            padding: 12,
                                            opacity: isUnlocked ? 1 : 0.4,
                                            filter: isUnlocked ? "none" : "grayscale(1)",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                gap: 12,
                                            }}
                                        >
                                            <div style={{ fontWeight: 800 }}>
                                                {a.icon ?? "⭐"} {a.name}{" "}
                                                <span style={{ color: "#666", fontWeight: 700 }}>
                                                    +{a.points}
                                                </span>
                                            </div>

                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: isUnlocked ? "green" : "#777",
                                                }}
                                            >
                                                {isUnlocked ? "Unlocked ✅" : "Locked 🔒"}
                                            </div>
                                        </div>

                                        {a.description && (
                                            <div style={{ color: "#666", marginTop: 4 }}>
                                                {a.description}
                                            </div>
                                        )}

                                        {/* ✅ progress */}
                                        <div style={{ marginTop: 10 }}>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                }}
                                            >
                                                <div style={{ fontSize: 12, color: "#666" }}>
                                                    Progress ({a.metric})
                                                </div>
                                                <div style={{ fontSize: 12, color: "#666" }}>
                                                    {formatProgress(a)}
                                                </div>
                                            </div>

                                            <div
                                                style={{
                                                    height: 8,
                                                    background: "#eee",
                                                    borderRadius: 999,
                                                    overflow: "hidden",
                                                    marginTop: 6,
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        height: "100%",
                                                        width: `${percent}%`,
                                                        background: isUnlocked ? "#22c55e" : "#999",
                                                        transition: "width 250ms ease",
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div style={{ border: "1px solid #eee", borderRadius: 10, padding: 10, minWidth: 130 }}>
            <div style={{ fontSize: 12, color: "#666" }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>{value}</div>
        </div>
    );
}
