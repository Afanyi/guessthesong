import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider, useAuth } from "./providers/AuthProvider";
import { Gameplay } from "./pages/Gameplay";
import { Home } from "./pages/Home";
import { Leaderboard } from "./pages/Leaderboard";
import { LoginPage } from "./pages/Login";
import { RegisterPage } from "./pages/Register";
import { Room } from "./pages/Room";
import { Settings } from "./pages/Settings";
import { TopBar } from "./components/TopBar";
import { Achievement } from "./pages/Achievement";

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="flex flex-col h-screen">
                    <TopBar />
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/room/:roomId" element={<Room />} />
                        <Route path="/leaderboard" element={<Leaderboard />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/gameplay" element={<Gameplay />} />
                        <Route
                            path="/achievement"
                            element={
                                <AuthRequired>
                                    <Achievement />
                                </AuthRequired>
                            }
                        />
                        <Route path="/auth/login" element={<LoginPage />} />
                        <Route path="/auth/register" element={<RegisterPage />} />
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
        return <Navigate to={`/auth/login?redirect=${pathname}${search}`} />;
    }
    return <>{children}</>;
};

export default App;
