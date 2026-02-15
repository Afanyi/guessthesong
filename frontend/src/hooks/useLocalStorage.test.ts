import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it("initializes with default value", () => {
        const { result } = renderHook(() => useLocalStorage("test-key", "default"));
        expect(result.current[0]).toBe("default");
    });

    it("returns stored value from localStorage", () => {
        localStorage.setItem("test-key", JSON.stringify("stored-value"));
        const { result } = renderHook(() => useLocalStorage("test-key", "default"));
        expect(result.current[0]).toBe("stored-value");
    });

    it("updates localStorage when value changes", () => {
        const { result } = renderHook(() => useLocalStorage("test-key", "initial"));

        act(() => {
            result.current[1]("new-value");
        });

        expect(result.current[0]).toBe("new-value");
        expect(localStorage.getItem("test-key")).toBe(JSON.stringify("new-value"));
    });

    it("works with objects", () => {
        const initialObject = { name: "test", value: 123 };
        const { result } = renderHook(() => useLocalStorage("test-obj", initialObject));

        expect(result.current[0]).toEqual(initialObject);

        act(() => {
            result.current[1]({ name: "updated", value: 456 });
        });

        expect(result.current[0]).toEqual({ name: "updated", value: 456 });
        expect(JSON.parse(localStorage.getItem("test-obj")!)).toEqual({
            name: "updated",
            value: 456,
        });
    });

    it("syncs across multiple hook instances", () => {
        const { result: result1 } = renderHook(() => useLocalStorage("shared-key", "initial"));
        const { result: result2 } = renderHook(() => useLocalStorage("shared-key", "initial"));

        expect(result1.current[0]).toBe("initial");
        expect(result2.current[0]).toBe("initial");

        act(() => {
            result1.current[1]("updated");
        });

        expect(result1.current[0]).toBe("updated");
        expect(localStorage.getItem("shared-key")).toBe(JSON.stringify("updated"));
    });

    it("handles null values", () => {
        const { result } = renderHook(() => useLocalStorage<string | null>("test-key", null));

        expect(result.current[0]).toBe(null);

        act(() => {
            result.current[1]("value");
        });

        expect(result.current[0]).toBe("value");

        act(() => {
            result.current[1](null);
        });

        expect(result.current[0]).toBe(null);
    });

    it("handles arrays", () => {
        const initialArray = [1, 2, 3];
        const { result } = renderHook(() => useLocalStorage("test-array", initialArray));

        expect(result.current[0]).toEqual(initialArray);

        act(() => {
            result.current[1]([4, 5, 6]);
        });

        expect(result.current[0]).toEqual([4, 5, 6]);
    });

    it("persists data across component remounts", () => {
        const { result: result1, unmount } = renderHook(() =>
            useLocalStorage("persist-key", "initial")
        );

        act(() => {
            result1.current[1]("persisted-value");
        });

        unmount();

        const { result: result2 } = renderHook(() => useLocalStorage("persist-key", "default"));

        expect(result2.current[0]).toBe("persisted-value");
    });
});
