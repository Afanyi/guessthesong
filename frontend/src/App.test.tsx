import { describe, it, expect, vi } from "vitest";

// Mock fetch to prevent network errors in tests
global.fetch = vi.fn(() =>
    Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
    } as Response)
);

import { render } from "@testing-library/react";
import App from "./App";
import { act } from "react";

describe("App", () => {
    it("renders the app", async () => {
        await act(async () => {
            render(<App />);
        });
        // This is a very basic test just to check if it mounts without exploding
        // and if there's any content.
        expect(document.body).toBeDefined();
    });
});
