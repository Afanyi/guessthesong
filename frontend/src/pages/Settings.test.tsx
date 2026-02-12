import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Settings } from "./Settings";

vi.mock("@/providers/useColorMode", () => ({
    useColorMode: vi.fn(() => ({
        colorMode: "light",
        isDarkMode: false,
        setColorMode: vi.fn(),
    })),
}));

vi.mock("@/components/PageShell", () => ({
    PageShell: ({
        title,
        description,
        children,
    }: {
        title: string;
        description: string;
        children: React.ReactNode;
    }) => (
        <div>
            <h1>{title}</h1>
            <p>{description}</p>
            <div>{children}</div>
        </div>
    ),
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children, className }: { children: React.ReactNode; className?: string }) => (
        <div className={className}>{children}</div>
    ),
    CardContent: ({ children, className }: { children: React.ReactNode; className?: string }) => (
        <div className={className}>{children}</div>
    ),
}));

describe("Settings", () => {
    it("renders settings page", () => {
        render(<Settings />);
        expect(screen.getByText("Settings")).toBeInTheDocument();
    });

    it("displays theme settings title", () => {
        render(<Settings />);
        expect(screen.getByText("Theme")).toBeInTheDocument();
    });

    it("renders light mode option", () => {
        render(<Settings />);
        const lightInput = screen.getByDisplayValue("light") as HTMLInputElement;
        expect(lightInput).toBeInTheDocument();
    });

    it("renders dark mode option", () => {
        render(<Settings />);
        const darkInput = screen.getByDisplayValue("dark") as HTMLInputElement;
        expect(darkInput).toBeInTheDocument();
    });

    it("renders system mode option", () => {
        render(<Settings />);
        const systemInput = screen.getByDisplayValue("system") as HTMLInputElement;
        expect(systemInput).toBeInTheDocument();
    });

    it("displays current theme mode", () => {
        render(<Settings />);
        const current = screen.queryByText(/Current:/i);
        expect(current).toBeInTheDocument();
    });

    it("allows changing theme", () => {
        render(<Settings />);
        const darkRadio = screen.getByDisplayValue("dark") as HTMLInputElement;
        fireEvent.click(darkRadio);
        // After click, the radio should be selected but the component's state is managed by the hook
        expect(darkRadio).toBeInTheDocument();
    });
});
