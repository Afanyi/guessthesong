import express from "express";
import cors from "cors";
import { CreateRoomInput, JoinRoomInput } from "dto";

const app = express();
const port = process.env.PORT || 3000;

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
