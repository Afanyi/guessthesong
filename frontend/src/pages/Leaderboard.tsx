import { useEffect, useState } from "react";
import { type LeaderboardEntry, type LeaderboardResponse } from "@guessthesong/dto";
import { UserAchievementsModal } from "./UserAchievements";

import { PageShell } from "@/components/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { dicebearUrl } from "../lib/avatar";
import { useApiRequest } from "@/hooks/useApiRequest";

export function Leaderboard() {
    const { apiRequest } = useApiRequest();
    const [rows, setRows] = useState<LeaderboardEntry[]>([]);

    const [selectedUser, setSelectedUser] = useState<LeaderboardEntry | null>(null);

    useEffect(() => {
        apiRequest<never, LeaderboardResponse>("/leaderboard", "GET").then(setRows);
    }, [apiRequest]);

    return (
        <PageShell
            title="Leaderboard"
            description="Who's currently leading? Click on a name to view achievements."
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
