import * as React from "react";
import { createContext, type ReactNode, useEffect } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage.ts";

export type ColorMode = "light" | "dark" | "system";

interface ColorModeContextType {
    colorMode: ColorMode;
    isDarkMode: boolean;
    setColorMode: (mode: ColorMode) => void;
}

const ColorModeContext = createContext<ColorModeContextType | undefined>(undefined);

interface ColorModeProviderProps {
    children: ReactNode;
}

export const ColorModeProvider = ({ children }: ColorModeProviderProps) => {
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

export const useColorMode = () => {
    const context = React.useContext(ColorModeContext);
    if (!context) {
        throw new Error("useColorMode must be used within ColorModeProvider");
    }
    return context;
};
