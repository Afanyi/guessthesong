import { type ReactNode, useEffect } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage.ts";
import type { ColorMode } from "./colorMode.types.ts";
import { ColorModeContext } from "./useColorMode.ts";

export const ColorModeProvider = ({ children }: { children: ReactNode }) => {
    const [colorMode, setColorMode] = useLocalStorage<ColorMode>("colorMode", "system");

    // Get initial system preference
    const initialSystemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    // Calculate isDarkMode based on current colorMode and system preference
    const isDarkMode = colorMode === "dark" || (colorMode === "system" && initialSystemPrefersDark);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDarkMode);
    }, [isDarkMode]);

    return (
        <ColorModeContext.Provider value={{ colorMode, setColorMode, isDarkMode }}>
            {children}
        </ColorModeContext.Provider>
    );
};
