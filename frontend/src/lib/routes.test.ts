import { describe, it, expect } from "vitest";
import { routes } from "./routes";

describe("routes", () => {
    it("exports home route", () => {
        expect(routes.home).toBeDefined();
        expect(typeof routes.home).toBe("string");
    });

    it("exports login route", () => {
        expect(routes.login).toBeDefined();
        expect(typeof routes.login).toBe("string");
    });

    it("exports register route", () => {
        expect(routes.register).toBeDefined();
        expect(typeof routes.register).toBe("string");
    });

    it("exports leaderboard route", () => {
        expect(routes.leaderboard).toBeDefined();
        expect(typeof routes.leaderboard).toBe("string");
    });

    it("exports settings route", () => {
        expect(routes.settings).toBeDefined();
        expect(typeof routes.settings).toBe("string");
    });

    it("exports userAccount route", () => {
        expect(routes.userAccount).toBeDefined();
        expect(typeof routes.userAccount).toBe("string");
    });

    it("exports gameplay route", () => {
        expect(routes.gameplay).toBeDefined();
        expect(typeof routes.gameplay).toBe("string");
    });

    it("all routes are strings", () => {
        Object.values(routes).forEach((route) => {
            expect(typeof route).toBe("string");
            expect(route.length).toBeGreaterThan(0);
        });
    });

    it("routes start with /", () => {
        Object.values(routes).forEach((route) => {
            expect(route).toMatch(/^\//);
        });
    });

    it("routes are consistent and unique", () => {
        const routeValues = Object.values(routes);
        const uniqueRoutes = new Set(routeValues);
        expect(uniqueRoutes.size).toBe(routeValues.length);
    });
});
