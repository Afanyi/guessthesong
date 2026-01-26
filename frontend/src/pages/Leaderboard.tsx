import { useEffect, useState } from "react";
import { type LeaderboardEntry } from "@guessthesong/dto";
import { UserAchievementsModal } from "./UserAchievements";

import { PageShell } from "@/components/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

    if (error)
        return (
            <PageShell title="Leaderboard" description="Sieh dir die besten Spieler an." >
                <Card>
                    <CardContent className="text-red-600">Error: {error}</CardContent>
                </Card>
            </PageShell>
        );

    return (
        <PageShell
            title="Leaderboard"
            description="Wer führt aktuell? Klicke auf einen Namen für Achievements."
        >
            <Card className="shadow-sm">
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/60">
                                <TableHead className="w-16 text-center">#</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead className="text-center">Won</TableHead>
                                <TableHead className="text-center">Played</TableHead>
                                <TableHead className="text-center">Score</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((u) => (
                                <TableRow
                                    key={u.id}
                                    className="cursor-pointer hover:bg-accent/60"
                                    onClick={() => setSelectedUser(u)}
                                >
                                    <TableCell className="text-center font-semibold">
                                        {u.position}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={dicebearUrl(u.avatarStyle, u.avatarSeed)}
                                                alt={`${u.username} avatar`}
                                                width={42}
                                                height={42}
                                                loading="lazy"
                                                className="h-10 w-10 rounded-full border border-white/40 bg-muted object-cover shadow-sm"
                                            />
                                            <span className="underline decoration-dotted underline-offset-4">
                                                {u.username}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">{u.gamesWon}</TableCell>
                                    <TableCell className="text-center">{u.gamesPlayed}</TableCell>
                                    <TableCell className="text-center font-semibold">
                                        {u.totalScore}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {selectedUser && (
                <UserAchievementsModal user={selectedUser} onClose={() => setSelectedUser(null)} />
            )}
        </PageShell>
    );
}
