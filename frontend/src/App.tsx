import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import YouTubeAuthError from "./pages/youtube/YouTubeAuthError";
import YouTubeAuthSuccess from "./pages/youtube/YouTubeAuthSuccess";
import YouTubeImportPage from "./pages/youtube/YouTubeImportPage";
import { Gameplay } from "./pages/Gameplay";
import { Home } from "./pages/Home";
import { Leaderboard } from "./pages/Leaderboard";
import { Room } from "./pages/Room";
import { Settings } from "./pages/Settings";
import { TopBar } from "./components/TopBar";
import { routes } from "./utils/routes";

function App() {
    return (
        <Router>
            <TopBar />
            <Routes>
                <Route path={routes.home} element={<Home />} />
                <Route path={`${routes.room}/:roomId`} element={<Room />} />
                <Route path={routes.leaderboard} element={<Leaderboard />} />
                <Route path={routes.settings} element={<Settings />} />
                <Route path={routes.gameplay} element={<Gameplay />} />
                <Route path={`${routes.youtube}/import`} element={<YouTubeImportPage />} />
                <Route path={`${routes.youtube}/success`} element={<YouTubeAuthSuccess />} />
                <Route path={`${routes.youtube}/error`} element={<YouTubeAuthError />} />
            </Routes>
        </Router>
    );
}

export default App;
