import { Request, Response } from "express";

export function listRooms(_req: Request, res: Response) {
    return res.json([
        { id: 1, name: "Room 1", numPlayers: 2 },
        { id: 2, name: "Room 2", numPlayers: 3 },
    ]);
}
