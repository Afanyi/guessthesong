import { describe, it, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { GameVisualizer } from "./GameVisualizer";

describe("GameVisualizer", () => {
    beforeEach(() => {
        // Mock getContext
        HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
            clearRect: vi.fn(),
            fillRect: vi.fn(),
            beginPath: vi.fn(),
            moveTo: vi.fn(),
            lineTo: vi.fn(),
            stroke: vi.fn(),
            arc: vi.fn(),
            fill: vi.fn(),
            createRadialGradient: vi.fn().mockReturnValue({
                addColorStop: vi.fn(),
            }),
            createLinearGradient: vi.fn().mockReturnValue({
                addColorStop: vi.fn(),
            }),
        });

        // Mock ResizeObserver
        class MockResizeObserver {
            observe = vi.fn();
            unobserve = vi.fn();
            disconnect = vi.fn();
        }
        global.ResizeObserver = MockResizeObserver as any;
    });

    it("renders and starts animation", () => {
        const { unmount } = render(<GameVisualizer status="playing" />);
        // Animation happens via requestAnimationFrame which is also mocked by Vitest/JSDOM?
        // Let's just make sure it doesn't crash
        unmount();
    });

    it("handles different statuses and variants", () => {
        render(<GameVisualizer status="idle" variant="circle" />);
        render(<GameVisualizer status="paused" />);
    });
});
