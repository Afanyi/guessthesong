import express from "express";
import cors from "cors";
import { z } from "zod";

const app = express();
const port = process.env.PORT || 3000;

export const ListRoomsOutput = z.array(
  z.object({
    id: z.number(),
    name: z.string(),
    numPlayers: z.number(),
  })
);
export type ListRoomsOutput = z.infer<typeof ListRoomsOutput>;

export const CreateRoomInput = z.object({
  name: z.string(),
});
export type CreateRoomInput = z.infer<typeof CreateRoomInput>;

export const JoinRoomInput = z.object({
  playerName: z.string(),
});
export type JoinRoomInput = z.infer<typeof JoinRoomInput>;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get("/room", (req, res) => {
  res.json([
    { id: 1, name: "Room 1", numPlayers: 2 },
    { id: 2, name: "Room 2", numPlayers: 3 },
  ]);
});

app.post("/room", (req, res) => {
  const parsed = CreateRoomInput.parse(req.body);
  console.log("Creating room: ", parsed);
  res.json({});
});

app.post("/room/:id/join", (req, res) => {
  const parsed = JoinRoomInput.parse(req.body);
  console.log(`Player joining room ${req.params.id}: `, parsed);
  res.json({});
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
