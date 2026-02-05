export type ColorMode = "light" | "dark" | "system";

export interface ColorModeContextType {
    colorMode: ColorMode;
    isDarkMode: boolean;
    setColorMode: (mode: ColorMode) => void;
}
