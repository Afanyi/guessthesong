import { createContext, useContext } from "react";
import type { ColorModeContextType } from "./colorMode.types.ts";

export const ColorModeContext = createContext<ColorModeContextType | undefined>(undefined);

export const useColorMode = () => {
    const context = useContext(ColorModeContext);
    if (!context) {
        throw new Error("useColorMode must be used within ColorModeProvider");
    }
    return context;
};
