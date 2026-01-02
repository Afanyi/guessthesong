import { useColorMode, type ColorMode } from "../providers/ColorModeProvider";

export function Settings() {
    const { colorMode, isDarkMode, setColorMode } = useColorMode();

    const currentResolved = isDarkMode ? "dark" : "light";

    const handleChange = (value: ColorMode) => setColorMode(value);

    return (
        <div className="mx-auto max-w-xl p-6 space-y-6">
            <h1 className="text-2xl font-semibold">Settings</h1>

            <section className="space-y-3">
                <h2 className="text-lg font-medium">Theme</h2>
                <p className="text-sm text-muted-foreground">
                    Current: <strong>{currentResolved}</strong>{" "}
                    {colorMode === "system" ? "(System)" : ""}
                </p>

                <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2">
                        <input
                            type="radio"
                            name="theme"
                            value="light"
                            checked={colorMode === "light"}
                            onChange={() => handleChange("light")}
                        />
                        <span>Light</span>
                    </label>

                    <label className="inline-flex items-center gap-2">
                        <input
                            type="radio"
                            name="theme"
                            value="dark"
                            checked={colorMode === "dark"}
                            onChange={() => handleChange("dark")}
                        />
                        <span>Dark</span>
                    </label>

                    <label className="inline-flex items-center gap-2">
                        <input
                            type="radio"
                            name="theme"
                            value="system"
                            checked={colorMode === "system"}
                            onChange={() => handleChange("system")}
                        />
                        <span>System</span>
                    </label>
                </div>
            </section>
        </div>
    );
}
