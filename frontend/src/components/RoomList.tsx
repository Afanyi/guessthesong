import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";

import { CreateRoomDialog } from "./CreateRoomDialog";
import { JoinRoomDialog } from "./JoinRoomDialog";
import { PageShell } from "./PageShell";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider";
import { useApiRequest } from "@/hooks/useApiRequest";
import type { GetRoomsResponse, Room } from "@guessthesong/dto";

const statusColors = {
    open: "text-green-600 bg-green-50 border-green-200",
    closed: "text-gray-600 bg-gray-50 border-gray-200",
    running: "text-blue-600 bg-blue-50 border-blue-200",
    preparing: "text-yellow-600 bg-yellow-50 border-yellow-200",
} as const;

export function RoomList() {
    const { isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const { apiRequest } = useApiRequest();

    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const fetchRooms = useCallback(async () => {
        const rooms = await apiRequest<never, GetRoomsResponse>("/rooms", "GET", {
            setInProgress: setLoading,
        });
        setRooms(rooms);
    }, [apiRequest]);

    useEffect(() => {
        (async () => await fetchRooms())();
    }, [fetchRooms]);

    const createRoomButton = (
        <Button
            size="sm"
            className="shadow-sm"
            onClick={() => {
                if (!isLoggedIn) return navigate(routes.login);
                setIsCreateOpen(true);
            }}
        >
            Create Room
        </Button>
    );

    return (
        <PageShell
            title="Game Rooms"
            description="Find a room or start your own game."
            actions={createRoomButton}
        >
            <Card className="shadow-sm">
                <CardContent className="space-y-4">
                    {loading && (
                        <div className="h-24 animate-pulse rounded-lg bg-muted/60" aria-hidden />
                    )}
                    {!loading && rooms.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-muted-foreground/30 bg-muted/40 p-6 text-center text-sm text-muted-foreground">
                            No rooms are currently open. Start a new one now!
                        </div>
                    ) : null}
                    {!loading && rooms.length > 0 && (
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/60">
                                    <TableHead>Room Name</TableHead>
                                    <TableHead className="text-center">Playlist</TableHead>
                                    <TableHead className="text-center">Rounds</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                    <TableHead className="text-center">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rooms.map((room) => (
                                    <TableRow key={room.id} className="cursor-pointer">
                                        <TableCell className="font-medium">{room.name}</TableCell>
                                        <TableCell className="text-center text-sm text-muted-foreground">
                                            {room.playlist.name}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {room.numberOfRounds}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[room.roomStatus as keyof typeof statusColors]}`}
                                            >
                                                {room.roomStatus}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (!isLoggedIn) return navigate(routes.login);
                                                    setSelectedRoom(room);
                                                }}
                                            >
                                                Join
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <JoinRoomDialog
                isOpen={selectedRoom !== null}
                room={selectedRoom}
                requestClose={() => setSelectedRoom(null)}
            />

            <CreateRoomDialog
                isOpen={isCreateOpen}
                requestClose={() => setIsCreateOpen(false)}
                onCreated={fetchRooms}
            />
        </PageShell>
    );
}
