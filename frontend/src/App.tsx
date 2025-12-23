import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { TopBar } from "./components/TopBar";
import { Home } from "./pages/Home";
import { Room } from "./pages/Room";
import { Leaderboard } from "./pages/Leaderboard";
import { Settings } from "./pages/Settings";
import { Gameplay } from "./pages/Gameplay";

function App() {
    return (
        <Router>
            <TopBar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/room/:roomId" element={<Room />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/gameplay" element={<Gameplay />} />
            </Routes>
            <Toaster />
        </Router>
    );
}

export default App;
