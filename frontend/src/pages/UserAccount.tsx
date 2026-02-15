import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";

import type {
    User,
    Room,
    Achievement,
    UserAchievement,
    GetRoomsResponse,
    GetAchievementsResponse,
    GetUserAchievementsResponse,
} from "@guessthesong/dto";

import { dicebearUrl } from "@/lib/avatar";
import { routes } from "@/lib/routes";
import { useAuth } from "@/providers/useAuth";
import { useApiRequest } from "@/hooks/useApiRequest";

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
import { YoutubeImporter } from "@/components/YoutubeImporter";

export function UserAccount() {
    const {
        actions: { onLogout, onTokenUpdated },
    } = useAuth();
    const { apiRequest } = useApiRequest();

    const [user, setUser] = useState<User | null>(null);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

    const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
    const [unlocked, setUnlocked] = useState<UserAchievement[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);

                const { user: current } = await apiRequest<never, { user: User }>(
                    "/auth/me",
                    "GET"
                );

                if (!current) {
                    setUser(null);
                    setLoading(false);
                    return;
                }

                setUser(current);
                setUsername(current.username || "");
                setEmail(current.email || "");

                const [myRooms, achievements, userAchievements] = await Promise.all([
                    apiRequest<never, GetRoomsResponse>("/users/rooms", "GET"),
                    apiRequest<never, GetAchievementsResponse>("/achievements", "GET"),
                    apiRequest<never, GetUserAchievementsResponse>(
                        `/users/${current.id}/achievements`,
                        "GET"
                    ),
                ]);

                setRooms(myRooms);
                setAllAchievements(achievements);
                setUnlocked(userAchievements);
            } finally {
                setLoading(false);
            }
        })();
    }, [apiRequest]);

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
        if (metric === "wins") return user.gamesWon ?? 0;
        if (metric === "played") return user.gamesPlayed ?? 0;
        return user.totalScore ?? 0;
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

        const trimmedUsername = username.trim();
        const trimmedEmail = email.trim();
        const trimmedPassword = newPassword.trim();

        if (trimmedPassword && trimmedPassword.length < 8) {
            toast.error("Update failed", {
                description: "Password must be at least 8 characters.",
            });
            return;
        }

        const payload: {
            username?: string;
            email?: string;
            password?: string;
        } = {
            username: trimmedUsername || undefined,
            email: trimmedEmail || undefined,
            password: trimmedPassword || undefined,
        };

        // Optional: avoid request if nothing changed (incl. no password)
        const nothingChanged =
            trimmedUsername === (user.username ?? "") &&
            trimmedEmail === (user.email ?? "") &&
            !trimmedPassword;

        if (nothingChanged) {
            toast.message("No changes to save");
            return;
        }

        try {
            setSaving(true);

            const { user: updated, accessToken: newToken } = await apiRequest<
                typeof payload,
                { user: User; accessToken: string | null }
            >("/users", "PUT", { payload });

            setUser(updated);
            if (newToken) onTokenUpdated(newToken);

            if (trimmedPassword) {
                setNewPassword("");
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

        await apiRequest<never, void>("/users", "DELETE", { setInProgress: setSaving });
        toast.success("Account deleted");
        onLogout();
    };

    const onDeleteRoom = async (roomId: string) => {
        if (!window.confirm("Delete this room?")) return;

        await apiRequest<never, void>(`/rooms/${roomId}`, "DELETE");
        setRooms((prev) => prev.filter((r) => r.id !== roomId));
        toast.success("Room deleted");
    };

    const onCopyRoomLink = async (roomId: string) => {
        console.log("onCopyRoomLink called", roomId);
        const url = `${window.location.origin}${routes.room}/${roomId}`;
        try {
            await navigator.clipboard.writeText(url);
            toast.success("Copied link");
        } catch {
            toast.error("Copy failed");
        }
    };

    if (loading)
        return <div className="max-w-6xl w-full mx-auto p-4 sm:p-6">Loading account...</div>;

    if (!user) {
        return (
            <section className="max-w-6xl w-full mx-auto p-4 sm:p-6">
                <div className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
                    {"Failed to load account"}
                </div>
            </section>
        );
    }

    return (
        <section className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
            <AccountHeader user={user} />

            <ProfileCard
                username={username}
                email={email}
                saving={saving}
                onChangeUsername={setUsername}
                onChangeEmail={setEmail}
                newPassword={newPassword}
                onSave={onSaveProfile}
                onDelete={onDeleteAccount}
                onChangeNewPassword={setNewPassword}
            />

            <YoutubeImporter />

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
function AccountHeader({ user }: { user: User }) {
    const avatarStyle = user.avatarStyle ?? "adventurer";
    const avatarSeed = user.avatarSeed ?? user.username;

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
    newPassword: string;
    saving: boolean;
    onChangeUsername: (v: string) => void;
    onChangeEmail: (v: string) => void;
    onChangeNewPassword: (v: string) => void;
    onSave: () => void;
    onDelete: () => void;
}) {
    const {
        username,
        email,
        newPassword,
        saving,
        onChangeUsername,
        onChangeEmail,
        onChangeNewPassword,
        onSave,
        onDelete,
    } = props;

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

                <div className="space-y-2">
                    <Label htmlFor="newPassword">New password</Label>
                    <Input
                        id="newPassword"
                        type="password"
                        value={newPassword}
                        onChange={(e) => onChangeNewPassword(e.target.value)}
                        disabled={saving}
                        autoComplete="new-password"
                        placeholder="Leave blank to keep current password"
                    />
                    <div className="text-xs text-muted-foreground">Minimum 8 characters</div>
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
    user: User;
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
                    <Stat label="Won" value={user.gamesWon ?? 0} />
                    <Stat label="Played" value={user.gamesPlayed ?? 0} />
                    <Stat label="Score" value={user.totalScore ?? 0} />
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
    rooms: Room[];
    onJoin: (room: Room) => void;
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
                    <div className="grid gap-3 sm:grid-cols-2">
                        {rooms.map((room) => (
                            <div key={room.id} className="rounded-lg border p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="font-semibold truncate">{room.name}</div>
                                        <div className="text-sm text-muted-foreground">
                                            {room.playlist.name} · {room.numberOfRounds} rounds
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            Status: {room.roomStatus}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-2">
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
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
