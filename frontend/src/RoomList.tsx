import { useState, useEffect } from "react";
import type { ListRoomsOutput } from "dto";
import { useApiRequest } from "@/useApiRequest";

export function RoomList() {
  const [rooms, setRooms] = useState<ListRoomsOutput>([]);
  const [loading, setLoading] = useState(true);
  const { apiRequest } = useApiRequest();

  useEffect(() => {
    (async () => {
      const res = await apiRequest("/room", "GET", {
        setInProgress: setLoading,
      });
      setRooms(await res.json());
    })();
  }, []);

  if (loading) {
    return <div className="p-4">Loading rooms...</div>;
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Game Rooms</h1>
      <div className="text-sm text-gray-500">Found {rooms.length} rooms</div>
    </div>
  );
}
