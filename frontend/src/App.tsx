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
                <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50 to-slate-100 text-foreground dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
                    <div className="flex min-h-screen flex-col">
                        <TopBar />
                        <main className="flex-1">
                            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8">
                                <Routes>
                                    <Route path={routes.home} element={<Home />} />
                                    <Route path={`${routes.room}/:roomId`} element={<Room />} />
                                    <Route path={routes.leaderboard} element={<Leaderboard />} />
                                    <Route path={routes.settings} element={<Settings />} />
                                    <Route path={routes.gameplay} element={<Gameplay />} />

                                    <Route
                                        path={`${routes.youtube}/import`}
                                        element={<YouTubeImportPage />}
                                    />
                                    <Route
                                        path={`${routes.youtube}/success`}
                                        element={<YouTubeAuthSuccess />}
                                    />
                                    <Route
                                        path={`${routes.youtube}/error`}
                                        element={<YouTubeAuthError />}
                                    />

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
                            </div>
                        </main>
                        <Toaster />
                    </div>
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
