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
        <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900/90 text-white backdrop-blur">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <Link to={routes.home} className="flex items-center gap-2">
                    <span className="text-lg font-semibold leading-tight sm:text-2xl">
                        Guess The Song
                    </span>
                </Link>

                {/* Mobile hamburger */}
                <div className="md:hidden">
                    <Button
                        variant="outline"
                        className="h-9 border-white/20 bg-white/10 px-3 text-sm text-white hover:bg-white/20"
                        onClick={() => setIsMobileMenuOpen((v) => !v)}
                        aria-expanded={isMobileMenuOpen}
                        aria-label="Toggle navigation"
                    >
                        {isMobileMenuOpen ? "Schließen" : "Menü"}
                    </Button>
                </div>

                {/* Desktop nav */}
                <nav className="hidden items-center gap-2 md:flex">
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
                <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6 md:hidden">
                    <nav className="flex flex-col gap-2 rounded-xl border border-white/10 bg-slate-900/95 p-3 shadow-lg backdrop-blur">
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
                                url={routes.login}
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

    const variant = isHighlighted ? "secondary" : "ghost";
    const className = isHighlighted
        ? "w-full justify-center text-center text-sm font-semibold md:w-auto md:justify-center"
        : "w-full justify-center text-center text-sm font-semibold text-white hover:bg-white/15 md:w-auto md:justify-center";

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
            <Button variant={variant} className={className}>
                {label}
            </Button>
        </Link>
    );
}
