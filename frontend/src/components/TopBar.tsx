import { Link, useLocation } from "react-router-dom";

import { AuthButton } from "@/components/AuthButton.tsx";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/AuthProvider";

export function TopBar() {
    const location = useLocation();
    const { isLoggedIn } = useAuth();
    const isHome = location.pathname === "/";
    const isLeaderboard = location.pathname === "/leaderboard";

    return (
        <header className="bg-slate-900 text-white p-4 sticky top-0 z-40">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
                <h1 className="text-3xl font-bold">Guess The Song</h1>

                <nav className="flex gap-2">
                    <Link to="/">
                        <Button
                            variant={isHome ? "default" : "outline"}
                            className={
                                isHome
                                    ? "bg-blue-600 hover:bg-blue-700"
                                    : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                            }
                        >
                            Room List
                        </Button>
                    </Link>
                    <Link to="/leaderboard">
                        <Button
                            variant={isLeaderboard ? "default" : "outline"}
                            className={
                                isLeaderboard
                                    ? "bg-blue-600 hover:bg-blue-700"
                                    : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                            }
                        >
                            Leaderboard
                        </Button>
                    </Link>
                    <Link to="/settings">
                        <Button
                            variant={location.pathname === "/settings" ? "default" : "outline"}
                            className={
                                location.pathname === "/settings"
                                    ? "bg-blue-600 hover:bg-blue-700"
                                    : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                            }
                        >
                            Settings
                        </Button>
                    </Link>
                    <Link to="/gameplay">
                        <Button
                            variant={location.pathname === "/gameplay" ? "default" : "outline"}
                            className={
                                location.pathname === "/gameplay"
                                    ? "bg-blue-600 hover:bg-blue-700"
                                    : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                            }
                        >
                            Gameplay
                        </Button>
                    </Link>

                    {isLoggedIn && (
                        <Link to="/achievement">
                            <Button
                                variant={
                                    location.pathname === "/achievement" ? "default" : "outline"
                                }
                                className={
                                    location.pathname === "/achievement"
                                        ? "bg-blue-600 hover:bg-blue-700"
                                        : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                                }
                            >
                                Achievements
                            </Button>
                        </Link>
                    )}

                    <AuthButton
                        variant={location.pathname.startsWith("/auth/") ? "default" : "outline"}
                        className={
                            location.pathname.startsWith("/auth/")
                                ? "bg-blue-600 hover:bg-blue-700"
                                : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                        }
                    />
                </nav>
            </div>
        </header>
    );
}
