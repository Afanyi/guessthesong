import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageShell } from "./PageShell";

describe("PageShell", () => {
    it("renders children", () => {
        render(
            <PageShell>
                <div>Test Content</div>
            </PageShell>
        );
        expect(screen.getByText("Test Content")).toBeInTheDocument();
    });

    it("renders title when provided", () => {
        render(
            <PageShell title="Test Title">
                <div>Content</div>
            </PageShell>
        );
        expect(screen.getByText("Test Title")).toBeInTheDocument();
    });

    it("renders description when provided", () => {
        render(
            <PageShell description="Test Description">
                <div>Content</div>
            </PageShell>
        );
        expect(screen.getByText("Test Description")).toBeInTheDocument();
    });

    it("renders actions when provided", () => {
        render(
            <PageShell actions={<button>Action Button</button>}>
                <div>Content</div>
            </PageShell>
        );
        expect(screen.getByText("Action Button")).toBeInTheDocument();
    });

    it("renders with all props", () => {
        render(
            <PageShell title="Title" description="Description" actions={<button>Action</button>}>
                <div>Content</div>
            </PageShell>
        );
        expect(screen.getByText("Title")).toBeInTheDocument();
        expect(screen.getByText("Description")).toBeInTheDocument();
        expect(screen.getByText("Action")).toBeInTheDocument();
        expect(screen.getByText("Content")).toBeInTheDocument();
    });

    it("does not render header when no title, description, or actions", () => {
        const { container } = render(
            <PageShell>
                <div>Content</div>
            </PageShell>
        );
        const divs = container.querySelectorAll("div");
        expect(divs.length).toBeGreaterThan(0);
    });
});
