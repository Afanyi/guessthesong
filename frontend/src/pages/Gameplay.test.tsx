import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Gameplay } from "./Gameplay";

describe("Gameplay", () => {
    it("renders gameplay info page", () => {
        render(
            <BrowserRouter>
                <Gameplay />
            </BrowserRouter>
        );
        expect(screen.getByText("Match flow")).toBeInTheDocument();
        expect(screen.getByText("Round mechanics")).toBeInTheDocument();
    });
});
