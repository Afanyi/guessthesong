import { CreateRoomRequest } from "@guessthesong/dto";
import { Room } from "@guessthesong/dto";

export function createRoom(request: CreateRoomRequest): Room {
    console.log("Creating room: ", request);
    return {
        id: "1",
        name: request.name,
        players: [],
        theme: "default",
        password: null,
        numberOfRounds: 5,
        roundTime: 60,
    };
}
