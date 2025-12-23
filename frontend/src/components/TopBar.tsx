import { Link, useLocation } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { routes } from "@/utils/routes";

export function TopBar() {
    return (
        <header className="bg-slate-900 text-white p-4 sticky top-0 z-40">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
                <h1 className="text-3xl font-bold">Guess The Song</h1>

                <nav className="flex gap-2">
                    <NavigationLink url={routes.home} label="Room List" />
                    <NavigationLink url={routes.leaderboard} label="Leaderboard" />
                    <NavigationLink url={routes.settings} label="Settings" />
                    <NavigationLink url={routes.gameplay} label="Gameplay" />
                    <NavigationLink url={`${routes.youtube}/import`} label="YouTube" />
                </nav>
            </div>
        </header>
    );
}

function NavigationLink({ url, label }: { url: string; label: string }) {
    const location = useLocation();

    // NOTE: ternary check because we want exact match for home, but partial match for others e.g. Youtube sub-pages
    const isHighlighted =
        url === routes.home
            ? location.pathname === url
            : location.pathname === url || location.pathname.includes(url);

    return (
        <Link to={url}>
            <Button
                variant={isHighlighted ? "default" : "outline"}
                className={
                    isHighlighted
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                }
            >
                {label}
            </Button>
        </Link>
    );
}
