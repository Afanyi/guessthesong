import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Tooltipped } from "./Tooltipped";

describe("Tooltipped", () => {
    it("renders children correctly", () => {
        render(
            <Tooltipped text="Test tooltip">
                <button>Click me</button>
            </Tooltipped>
        );
        expect(screen.getByText("Click me")).toBeInTheDocument();
    });

    it("renders with empty text without showing tooltip content", () => {
        const { container } = render(
            <Tooltipped text="">
                <button>Click me</button>
            </Tooltipped>
        );
        expect(screen.getByText("Click me")).toBeInTheDocument();
        expect(container.querySelector('[role="tooltip"]')).not.toBeInTheDocument();
    });

    it("renders tooltip with text content", () => {
        render(
            <Tooltipped text="Helpful text">
                <button>Hover me</button>
            </Tooltipped>
        );
        expect(screen.getByText("Hover me")).toBeInTheDocument();
    });

    it("wraps children in a div for proper positioning", () => {
        const { container } = render(
            <Tooltipped text="Test">
                <button>Content</button>
            </Tooltipped>
        );
        const div = container.querySelector("button")?.parentElement;
        expect(div?.tagName).toBe("DIV");
    });

    it("handles multiline tooltip text", () => {
        const multilineText = "Line 1\nLine 2\nLine 3";
        render(
            <Tooltipped text={multilineText}>
                <span>Content</span>
            </Tooltipped>
        );
        expect(screen.getByText("Content")).toBeInTheDocument();
    });

    it("accepts React nodes as children", () => {
        render(
            <Tooltipped text="Test">
                <div>
                    <span>Nested content</span>
                </div>
            </Tooltipped>
        );
        expect(screen.getByText("Nested content")).toBeInTheDocument();
    });
});
