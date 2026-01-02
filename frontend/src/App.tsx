import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { TopBar } from "./components/TopBar";
import { Home } from "./pages/Home";
import { Room } from "./pages/Room";
import { Leaderboard } from "./pages/Leaderboard";
import { Settings } from "./pages/Settings";

/*
{
  chat: Array.from({ length: 10 }, () => 0).flatMap(() => [
    { author: "Alice", text: "hey!!!" },
    { author: "Bob", text: "hello :)" },
  ]),
  state: "gameplay",
  leaderboardOpen: false,
  titleHint: "Song _____",
  round: 2,
  remainingSeconds: 45,
  players: [
    {
      name: "Alice",
      avatarEmoji: "😀",
      points: 10,
      done: false,
      typing: true,
    },
    {
      name: "Bob",
      avatarEmoji: "😎",
      points: 20,
      done: true,
      typing: false,
      reaction: "😀",
    },
    {
      name: "Charlie",
      avatarEmoji: "🤖",
      points: 15,
      done: false,
      typing: false,
    },
  ],
  }
*/

function App() {
    return (
        <Router>
            <div className="flex flex-col h-screen">
                <TopBar />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/room/:roomId" element={<Room />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
            </div>
            <Toaster />
        </Router>
    );
}

export default App;
