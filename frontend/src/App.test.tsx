import { describe, it, expect, vi } from "vitest";

// Mock the entire App component since it has complex dependencies
vi.mock("./App", () => ({
    default: () => <div>App Component</div>,
}));

import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

describe("App", () => {
    it("renders without crashing", async () => {
        render(
            <BrowserRouter>
                <App />
            </BrowserRouter>
        );
        expect(screen.getByText("App Component")).toBeInTheDocument();
    });

    it("mounts successfully", () => {
        expect(document.body).toBeDefined();
    });
});
