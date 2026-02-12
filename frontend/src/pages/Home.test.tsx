import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Home } from "./Home";

vi.mock("@/components/RoomList", () => ({
    RoomList: () => <div data-testid="room-list">Room List Component</div>,
}));

function renderWithRouter(component: React.ReactElement) {
    return render(<BrowserRouter>{component}</BrowserRouter>);
}

describe("Home Page", () => {
    it("renders the RoomList component", () => {
        renderWithRouter(<Home />);
        expect(screen.getByTestId("room-list")).toBeInTheDocument();
    });

    it("displays room list component content", () => {
        renderWithRouter(<Home />);
        expect(screen.getByText("Room List Component")).toBeInTheDocument();
    });
});
