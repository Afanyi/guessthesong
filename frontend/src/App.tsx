import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";

import YouTubeAuthError from "./pages/youtube/YouTubeAuthError";
import YouTubeAuthSuccess from "./pages/youtube/YouTubeAuthSuccess";
import YouTubeImportPage from "./pages/youtube/YouTubeImportPage";
import { AuthProvider, useAuth } from "./providers/AuthProvider";
import { Gameplay } from "./pages/Gameplay";
import { Home } from "./pages/Home";
import { Leaderboard } from "./pages/Leaderboard";
import { LoginPage } from "./pages/Login";
import { RegisterPage } from "./pages/Register";
import { Room } from "./pages/Room";
import { Settings } from "./pages/Settings";
import { TopBar } from "./components/TopBar";
import { UserAccount } from "./pages/UserAccount";
import { routes } from "./utils/routes";

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="flex flex-col h-screen">
                    <TopBar />
                    <Routes>
                        <Route path={routes.home} element={<Home />} />
                        <Route path={`${routes.room}/:roomId`} element={<Room />} />
                        <Route path={routes.leaderboard} element={<Leaderboard />} />
                        <Route path={routes.settings} element={<Settings />} />
                        <Route path={routes.gameplay} element={<Gameplay />} />

                        <Route path={`${routes.youtube}/import`} element={<YouTubeImportPage />} />
                        <Route
                            path={`${routes.youtube}/success`}
                            element={<YouTubeAuthSuccess />}
                        />
                        <Route path={`${routes.youtube}/error`} element={<YouTubeAuthError />} />

                        <Route
                            path={routes.userAccount}
                            element={
                                <AuthRequired>
                                    <UserAccount />
                                </AuthRequired>
                            }
                        />

                        <Route path={routes.login} element={<LoginPage />} />
                        <Route path={routes.register} element={<RegisterPage />} />
                    </Routes>
                    <Toaster />
                </div>
            </AuthProvider>
        </Router>
    );
}

const AuthRequired = ({ children }: { children: React.ReactNode }) => {
    const { isLoggedIn } = useAuth();
    const { pathname, search } = useLocation();

    if (!isLoggedIn) {
        return <Navigate to={`${routes.login}?redirect=${pathname}${search}`} />;
    }
    return <>{children}</>;
};

export default App;
