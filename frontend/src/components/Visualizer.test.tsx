import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Visualizer } from "./Visualizer";

describe("Visualizer", () => {
    it("is a valid component", () => {
        expect(Visualizer).toBeDefined();
    });

    it("accepts howl prop", () => {
        const { container } = render(<Visualizer howl={null} />);
        expect(container).toBeTruthy();
    });
});
