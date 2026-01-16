import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

import type { DbRoom, DbUser } from "@guessthesong/dto";
import {
    roomsResponseSchema,
    selectAchievementSchema,
    selectUserAchievementSchema,
    userWrappedSchema,
} from "@guessthesong/dto";

import { deleteRoom } from "@/api/rooms";
import { dicebearUrl } from "@/lib/avatar";
import { fetchAllAchievements, fetchUserUnlocked } from "@/api/user_achievement";
import { getAccessToken } from "@/api/joinRoom";
import { routes } from "@/utils/routes";
import { updateUser, deleteUser } from "@/api/user";
import { useAuth } from "@/providers/AuthProvider";

import { JoinRoomDialog } from "@/components/JoinRoomDialog";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Achievement = z.infer<typeof selectAchievementSchema>;
type UserAchievement = z.infer<typeof selectUserAchievementSchema>;

/**
 * Fetches the current authenticated user's data from the backend.
 */
async function fetchUser(): Promise<DbUser> {
    const token = getAccessToken();
    if (!token) throw new Error("Not authenticated");

    const res = await fetch(routes.api.authMe, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error("Failed to load user");
    return userWrappedSchema.parse(await res.json()).user;
}

/**
 * Fetches the rooms created by the current authenticated user from the backend.
 */
async function fetchMyRooms(): Promise<DbRoom[]> {
    const token = getAccessToken();
    if (!token) throw new Error("Not authenticated");

    const res = await fetch(`${routes.api.users}/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error("Failed to load rooms");
    return roomsResponseSchema.parse(await res.json()).rooms;
}

export function UserAccount() {
    const {
        actions: { onLogout, onTokenUpdated },
    } = useAuth();

    const [user, setUser] = useState<DbUser | null>(null);
    const [rooms, setRooms] = useState<DbRoom[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<DbRoom | null>(null);

    const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
    const [unlocked, setUnlocked] = useState<UserAchievement[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");

    useEffect(() => {
        let alive = true;

        (async () => {
            try {
                setLoading(true);
                setError(null);

                const current = await fetchUser();
                if (!alive) return;

                setUser(current);
                setUsername(current.username);
                setEmail(current.email);

                const [myRooms, allA, unlockedA] = await Promise.all([
                    fetchMyRooms(),
                    fetchAllAchievements(),
                    fetchUserUnlocked(current.id),
                ]);

                if (!alive) return;

                setRooms(myRooms);
                setAllAchievements(allA);
                setUnlocked(unlockedA);
            } catch (e) {
                if (!alive) return;
                setError(e instanceof Error ? e.message : "Failed to load account");
            } finally {
                if (!alive) return;
                setLoading(false);
            }
        })();

        return () => {
            alive = false;
        };
    }, []);

    const unlockedSet = useMemo(() => new Set(unlocked.map((x) => x.achievementId)), [unlocked]);

    const achievementPoints = useMemo(() => {
        return allAchievements.reduce(
            (sum, a) => (unlockedSet.has(a.id) ? sum + a.points : sum),
            0
        );
    }, [allAchievements, unlockedSet]);

    const sortedAchievements = useMemo(() => {
        const copy = [...allAchievements];
        copy.sort((a, b) => {
            const au = unlockedSet.has(a.id) ? 0 : 1;
            const bu = unlockedSet.has(b.id) ? 0 : 1;
            if (au !== bu) return au - bu;
            return b.points - a.points;
        });
        return copy;
    }, [allAchievements, unlockedSet]);

    function getCurrentValue(metric: Achievement["metric"]) {
        if (!user) return 0;
        if (metric === "wins") return (user as any).gamesWon ?? 0;
        if (metric === "played") return (user as any).gamesPlayed ?? 0;
        return (user as any).totalScore ?? 0;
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

    const onSaveProfile = async () => {
        if (!user) return;

        try {
            setSaving(true);

            const { user: updated, accessToken: newToken } = await updateUser({
                username: username.trim() || undefined,
                email: email.trim() || undefined,
            });

            setUser(updated);

            if (newToken) {
                onTokenUpdated(newToken);
            }
            toast.success("Profile updated");
        } catch (e) {
            toast.error("Update failed", {
                description: e instanceof Error ? e.message : String(e),
            });
        } finally {
            setSaving(false);
        }
    };

    const onDeleteAccount = async () => {
        if (!window.confirm("Delete your account permanently? This cannot be undone.")) return;

        try {
            setSaving(true);
            await deleteUser();
            toast.success("Account deleted");
            onLogout();
        } catch (e) {
            toast.error("Delete failed", {
                description: e instanceof Error ? e.message : String(e),
            });
        } finally {
            setSaving(false);
        }
    };

    const onDeleteRoom = async (roomId: string) => {
        if (!window.confirm("Delete this room?")) return;

        try {
            await deleteRoom(roomId);
            setRooms((prev) => prev.filter((r) => r.id !== roomId));
            toast.success("Room deleted");
        } catch (e) {
            toast.error("Delete failed", {
                description: e instanceof Error ? e.message : String(e),
            });
        }
    };

    const onCopyRoomLink = async (roomId: string) => {
        const url = `${window.location.origin}${routes.room}/${roomId}`;
        try {
            await navigator.clipboard.writeText(url);
            toast.success("Copied link");
        } catch {
            toast.error("Copy failed");
        }
    };

    if (loading) return <div className="max-w-6xl mx-auto p-4 sm:p-6">Loading account...</div>;

    if (error || !user) {
        return (
            <section className="max-w-6xl mx-auto p-4 sm:p-6">
                <div className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
                    {error ?? "Failed to load account"}
                </div>
            </section>
        );
    }

    return (
        <section className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
            <AccountHeader user={user} />

            <ProfileCard
                username={username}
                email={email}
                saving={saving}
                onChangeUsername={setUsername}
                onChangeEmail={setEmail}
                onSave={onSaveProfile}
                onDelete={onDeleteAccount}
            />

            <AchievementsCard
                user={user}
                achievementPoints={achievementPoints}
                achievements={sortedAchievements}
                unlockedSet={unlockedSet}
                formatProgress={formatProgress}
                progressPercent={progressPercent}
            />

            <CreatedRoomsCard
                rooms={rooms}
                onJoin={setSelectedRoom}
                onCopyLink={onCopyRoomLink}
                onDelete={onDeleteRoom}
            />

            <JoinRoomDialog
                isOpen={selectedRoom !== null}
                room={selectedRoom}
                requestClose={() => setSelectedRoom(null)}
            />
        </section>
    );
}

/**
 * Stat displays a single statistic with a label and value.
 */
function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div className="border rounded-lg p-3 min-w-[130px]">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-lg font-extrabold">{value}</div>
        </div>
    );
}

/**
 * AccountHeader displays the user's avatar, username, and email.
 */
function AccountHeader({ user }: { user: DbUser }) {
    const avatarStyle = (user as any).avatarStyle ?? "adventurer";
    const avatarSeed = (user as any).avatarSeed ?? user.username;

    return (
        <div className="flex items-center gap-4">
            <img
                src={dicebearUrl(avatarStyle, avatarSeed)}
                alt="avatar"
                width={56}
                height={56}
                className="rounded-full border bg-muted"
            />
            <div>
                <h1 className="text-2xl font-bold">Account</h1>
                <div className="text-sm text-muted-foreground">
                    {user.username} · {user.email}
                </div>
            </div>
        </div>
    );
}

/**
 * ProfileCard allows updating username and email, and deleting the account.
 */
function ProfileCard(props: {
    username: string;
    email: string;
    saving: boolean;
    onChangeUsername: (v: string) => void;
    onChangeEmail: (v: string) => void;
    onSave: () => void;
    onDelete: () => void;
}) {
    const { username, email, saving, onChangeUsername, onChangeEmail, onSave, onDelete } = props;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                    Update username/email. Avatar is managed by the app.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            value={username}
                            onChange={(e) => onChangeUsername(e.target.value)}
                            disabled={saving}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            value={email}
                            onChange={(e) => onChangeEmail(e.target.value)}
                            disabled={saving}
                        />
                    </div>
                </div>
            </CardContent>
            <CardFooter className="justify-between gap-3">
                <Button onClick={onSave} disabled={saving}>
                    Save changes
                </Button>
                <Button variant="destructive" onClick={onDelete} disabled={saving}>
                    Delete account
                </Button>
            </CardFooter>
        </Card>
    );
}

/**
 * AchievementsCard displays the user's achievements and progress. - Similar styles to Leaderboard achievements.
 */
function AchievementsCard(props: {
    user: DbUser;
    achievementPoints: number;
    achievements: Achievement[];
    unlockedSet: Set<string>;
    formatProgress: (a: Achievement) => string;
    progressPercent: (a: Achievement) => number;
}) {
    const { user, achievementPoints, achievements, unlockedSet, formatProgress, progressPercent } =
        props;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Achievements</CardTitle>
                <CardDescription>
                    Achievements are calculated from wins/played/score
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-3 flex-wrap">
                    <Stat label="Won" value={(user as any).gamesWon ?? 0} />
                    <Stat label="Played" value={(user as any).gamesPlayed ?? 0} />
                    <Stat label="Score" value={(user as any).totalScore ?? 0} />
                    <Stat label="Achievement Points" value={achievementPoints} />
                </div>

                {achievements.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No achievements configured.</div>
                ) : (
                    <div className="grid gap-3">
                        {achievements.map((a) => {
                            const isUnlocked = unlockedSet.has(a.id);
                            const percent = progressPercent(a);

                            return (
                                <div
                                    key={a.id}
                                    className={`rounded-lg border p-4 ${isUnlocked ? "" : "opacity-50 grayscale"}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="font-extrabold">
                                            {(a.icon ?? "⭐") + " "}
                                            {a.name}{" "}
                                            <span className="text-muted-foreground font-bold">
                                                +{a.points}
                                            </span>
                                        </div>
                                        <div
                                            className={`text-xs ${isUnlocked ? "text-green-600" : "text-muted-foreground"}`}
                                        >
                                            {isUnlocked ? "Unlocked" : "Locked"}
                                        </div>
                                    </div>

                                    {a.description && (
                                        <div className="text-sm text-muted-foreground mt-1">
                                            {a.description}
                                        </div>
                                    )}

                                    <div className="mt-3">
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <div>Progress ({a.metric})</div>
                                            <div>{formatProgress(a)}</div>
                                        </div>
                                        <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                                            <div
                                                className={`h-full ${isUnlocked ? "bg-green-500" : "bg-slate-400"}`}
                                                style={{
                                                    width: `${percent}%`,
                                                    transition: "width 250ms ease",
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

/**
 * CreatedRoomsCard displays the rooms created by the user with actions.
 */
function CreatedRoomsCard(props: {
    rooms: DbRoom[];
    onJoin: (room: DbRoom) => void;
    onCopyLink: (roomId: string) => void;
    onDelete: (roomId: string) => void;
}) {
    const { rooms, onJoin, onCopyLink, onDelete } = props;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Created rooms</CardTitle>
                <CardDescription>
                    Use “Join” to establish a Web Socket connection. Copy link is available for
                    sharing.
                </CardDescription>
            </CardHeader>

            <CardContent>
                {rooms.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No rooms created yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-border">
                            <thead className="bg-muted text-foreground">
                                <tr>
                                    <th className="border border-border p-2 text-left">Room</th>
                                    <th className="border border-border p-2 text-center">
                                        Category
                                    </th>
                                    <th className="border border-border p-2 text-center">Rounds</th>
                                    <th className="border border-border p-2 text-center">Status</th>
                                    <th className="border border-border p-2 text-center">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rooms.map((room) => (
                                    <tr
                                        key={room.id}
                                        className="bg-transparent text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                    >
                                        <td className="border border-border p-2">{room.name}</td>
                                        <td className="border border-border p-2 text-center">
                                            {room.category}
                                        </td>
                                        <td className="border border-border p-2 text-center">
                                            {room.roundCount}
                                        </td>
                                        <td className="border border-border p-2 text-center">
                                            {room.roomStatus}
                                        </td>
                                        <td className="border border-border p-2">
                                            <div className="flex items-center justify-center gap-2 flex-wrap">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onJoin(room)}
                                                >
                                                    Join
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onCopyLink(room.id)}
                                                >
                                                    Copy link
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => onDelete(room.id)}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
