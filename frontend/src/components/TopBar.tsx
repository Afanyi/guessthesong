import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider";

export function TopBar() {
    const {
        isLoggedIn,
        actions: { onLogout },
    } = useAuth();

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    const handleLogout = () => {
        closeMobileMenu();
        onLogout();
    };

    return (
        <header className="bg-slate-900 text-white p-3 sm:p-4 sticky top-0 z-40">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
                <h1 className="text-lg sm:text-3xl font-bold leading-tight">Guess The Song</h1>

                {/* Mobile hamburger */}
                <div className="md:hidden">
                    <Button
                        variant="outline"
                        className="h-8 px-2 text-xs bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
                        onClick={() => setIsMobileMenuOpen((v) => !v)}
                    >
                        {isMobileMenuOpen ? "Close" : "Menu"}
                    </Button>
                </div>

                {/* Desktop nav */}
                <nav className="hidden md:flex gap-2 justify-end">
                    <NavigationLink url={routes.home} label="Room List" />
                    <NavigationLink url={routes.leaderboard} label="Leaderboard" />
                    <NavigationLink url={routes.gameplay} label="Gameplay" />
                    <NavigationLink url={`${routes.youtube}/import`} label="YouTube" />
                    {isLoggedIn && <NavigationLink url={routes.userAccount} label="Account" />}
                    <NavigationLink url={routes.settings} label="Settings" />
                    {!isLoggedIn ? (
                        <NavigationLink url={routes.login} label="Login" activePrefix="/auth" />
                    ) : (
                        <NavigationLink url={routes.login} label="Logout" onClick={onLogout} />
                    )}
                </nav>
            </div>

            {/* Mobile menu panel */}
            {isMobileMenuOpen && (
                <div className="md:hidden mt-3 max-w-6xl mx-auto rounded-lg border border-slate-700 bg-slate-900 p-3">
                    <nav className="flex flex-col gap-2">
                        <NavigationLink
                            url={routes.home}
                            label="Room List"
                            afterNavigate={closeMobileMenu}
                        />
                        <NavigationLink
                            url={routes.leaderboard}
                            label="Leaderboard"
                            afterNavigate={closeMobileMenu}
                        />
                        <NavigationLink
                            url={routes.gameplay}
                            label="Gameplay"
                            afterNavigate={closeMobileMenu}
                        />
                        <NavigationLink
                            url={`${routes.youtube}/import`}
                            label="YouTube"
                            afterNavigate={closeMobileMenu}
                        />
                        {isLoggedIn && (
                            <NavigationLink
                                url={routes.userAccount}
                                label="Account"
                                afterNavigate={closeMobileMenu}
                            />
                        )}
                        <NavigationLink
                            url={routes.settings}
                            label="Settings"
                            afterNavigate={closeMobileMenu}
                        />
                        {!isLoggedIn ? (
                            <NavigationLink
                                url={routes.login}
                                label="Login"
                                activePrefix="/auth"
                                afterNavigate={closeMobileMenu}
                            />
                        ) : (
                            <NavigationLink
                                url={routes.login} // unused when onClick is set, but required by props
                                label="Logout"
                                onClick={handleLogout}
                            />
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
}

/**
 * A navigation link that highlights itself when active.
 * If an onClick handler is provided, it behaves as an action button instead of a navigation link.
 * It works with sub-routes as well.
 */
function NavigationLink({
    url,
    label,
    exact = false,
    activePrefix,
    onClick,
    afterNavigate,
}: {
    url: string;
    label: string;
    exact?: boolean;
    activePrefix?: string;
    onClick?: () => void;
    afterNavigate?: () => void;
}) {
    const { pathname } = useLocation();

    // NOTE: Determine if the link should be highlighted
    const isHighlighted = activePrefix
        ? pathname.startsWith(activePrefix)
        : exact
          ? pathname === url
          : pathname === url || pathname.startsWith(`${url}/`);

    const variant = isHighlighted ? "default" : "outline";
    const sizeClass = "h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm";
    const className = isHighlighted
        ? `${sizeClass} bg-blue-600 hover:bg-blue-700`
        : `${sizeClass} bg-slate-700 text-white border-slate-600 hover:bg-slate-600`;

    // Action button (e.g. Logout)
    if (onClick) {
        return (
            <Button variant={variant} className={className} onClick={onClick}>
                {label}
            </Button>
        );
    }

    // Normal navigation link
    return (
        <Link to={url} onClick={afterNavigate} className="block w-full">
            <Button variant={variant} className={`${className} w-full justify-start`}>
                {label}
            </Button>
        </Link>
    );
}
