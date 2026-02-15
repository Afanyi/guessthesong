import { PageShell } from "@/components/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { useColorMode } from "../providers/useColorMode";
import type { ColorMode } from "../providers/colorMode.types";

export function Settings() {
    const { colorMode, isDarkMode, setColorMode } = useColorMode();

    const currentResolved = isDarkMode ? "dark" : "light";

    const handleChange = (value: ColorMode) => setColorMode(value);

    return (
        <PageShell title="Settings" description="Customize your appearance preferences.">
            <Card className="shadow-sm">
                <CardContent className="space-y-4 p-6">
                    <div className="space-y-2">
                        <h2 className="text-lg font-medium">Theme</h2>
                        <p className="text-sm text-muted-foreground">
                            Current: <strong className="font-semibold">{currentResolved}</strong>{" "}
                            {colorMode === "system" ? "(System)" : ""}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-sm font-medium">
                            <input
                                type="radio"
                                name="theme"
                                value="light"
                                checked={colorMode === "light"}
                                onChange={() => handleChange("light")}
                            />
                            <span>Light</span>
                        </label>

                        <label className="inline-flex items-center gap-2 text-sm font-medium">
                            <input
                                type="radio"
                                name="theme"
                                value="dark"
                                checked={colorMode === "dark"}
                                onChange={() => handleChange("dark")}
                            />
                            <span>Dark</span>
                        </label>

                        <label className="inline-flex items-center gap-2 text-sm font-medium">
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
                </CardContent>
            </Card>
        </PageShell>
    );
}
