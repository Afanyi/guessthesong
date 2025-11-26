import { JoinRoomRequest } from "dto";
import { Request, Response } from "express";

export function joinRoom(req: Request, res: Response) {
  const parsed = JoinRoomRequest.parse(req.body);
  console.log(`Player joining room ${req.params.id}: `, parsed);
  return res.json({});
}
