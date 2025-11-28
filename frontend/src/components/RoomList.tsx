import { useState, useEffect } from "react";
import type { ListRoomsResponse, Room } from "@guessthesong/dto";
import { useApiRequest } from "@/useApiRequest";
import { JoinRoomDialog } from "./JoinRoomDialog";

export function RoomList() {
    const [rooms, setRooms] = useState<ListRoomsResponse>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const { apiRequest } = useApiRequest();

    useEffect(() => {
        (async () => {
            const rooms = await apiRequest<null, ListRoomsResponse>("/room", "GET", {
                setInProgress: setLoading,
            });
            setRooms(rooms);
        })();
    }, [apiRequest]);

    if (loading) {
        return <div className="p-4">Loading rooms...</div>;
    }

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Game Rooms</h1>
            {rooms.length === 0 ? (
                <div className="text-sm text-gray-500">No rooms available</div>
            ) : (
                <table className="w-full border-collapse border border-gray-300">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="border border-gray-300 p-2 text-left">Room Name</th>
                            <th className="border border-gray-300 p-2 text-center">Players</th>
                            <th className="border border-gray-300 p-2 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.map((room) => (
                            <tr key={room.id} className="hover:bg-gray-50">
                                <td className="border border-gray-300 p-2">{room.name}</td>
                                <td className="border border-gray-300 p-2 text-center">
                                    {room.theme}
                                </td>
                                <td className="border border-gray-300 p-2 text-center">
                                    <button
                                        onClick={() => setSelectedRoom(room)}
                                        className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-1 px-3 rounded"
                                    >
                                        Join
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <JoinRoomDialog
                isOpen={selectedRoom !== null}
                room={
                    selectedRoom ?? {
                        id: "",
                        name: "",
                        theme: "",
                        password: null,
                        numberOfRounds: 0,
                        roundTime: 0,
                        players: [],
                    }
                }
                requestClose={() => setSelectedRoom(null)}
            />
        </div>
    );
}
