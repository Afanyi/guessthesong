import { ListRoomsResponse } from "@guessthesong/dto";

export function listRooms(): ListRoomsResponse {
    return [
        {
            id: "1",
            name: "Room 1",
            theme: "default",
            password: null,
            numberOfRounds: 5,
            roundTime: 60,
            players: [],
        },
        {
            id: "2",
            name: "Room 2",
            theme: "rock",
            password: "secret",
            numberOfRounds: 3,
            roundTime: 45,
            players: ["Alice", "Bob"],
        },
        {
            id: "3",
            name: "Room 3",
            theme: "pop",
            password: null,
            numberOfRounds: 4,
            roundTime: 30,
            players: ["Charlie"],
        },
    ];
}
