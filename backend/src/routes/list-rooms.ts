// import { ListRoomsResponse } from "@guessthesong/dto";

type Room = {
    id: number;
    name: string;
    numPlayers: number;
};

type ListRoomsResponse = Room[];

export function listRooms(): ListRoomsResponse {
    return [
        { id: 1, name: "Room 1", numPlayers: 2 },
        { id: 2, name: "Room 2", numPlayers: 3 },
    ];
}
