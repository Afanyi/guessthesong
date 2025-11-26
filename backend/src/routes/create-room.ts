import { CreateRoomRequest } from "dto";
import { Request, Response } from "express";

export function createRoom(req: Request, res: Response) {
  const parsed = CreateRoomRequest.parse(req.body);
  console.log("Creating room: ", parsed);
  return res.json({});
}
