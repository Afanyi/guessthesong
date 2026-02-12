import { describe, it, expect, vi } from "vitest";
import { handleFormError } from "./formErrorHandler";
import { ValidationError } from "@/providers/auth.types";

describe("handleFormError function", () => {
    it("handles ValidationError with path", () => {
        const setError = vi.fn();
        const setErrorMessage = vi.fn();
        const error = new ValidationError([
            { path: ["email"], message: "Invalid email", code: "invalid_string", type: "string" },
        ]);

        handleFormError(error, setError, setErrorMessage);

        expect(setError).toHaveBeenCalledWith("email", {
            type: "server",
            message: "Invalid email",
        });
        expect(setErrorMessage).not.toHaveBeenCalled();
    });

    it("handles ValidationError without path", () => {
        const setError = vi.fn();
        const setErrorMessage = vi.fn();
        const error = new ValidationError([
            { path: [], message: "Form error", code: "form_error", type: "string" },
        ]);

        handleFormError(error, setError, setErrorMessage);

        expect(setErrorMessage).toHaveBeenCalledWith("Form error");
    });

    it("handles regular Error", () => {
        const setError = vi.fn();
        const setErrorMessage = vi.fn();
        const error = new Error("Something went wrong");

        handleFormError(error, setError, setErrorMessage);

        expect(setErrorMessage).toHaveBeenCalledWith("Something went wrong");
    });

    it("handles unknown error type", () => {
        const setError = vi.fn();
        const setErrorMessage = vi.fn();

        handleFormError("unknown error", setError, setErrorMessage);

        expect(setErrorMessage).toHaveBeenCalledWith(
            "An unexpected error occurred. Please try again."
        );
    });

    it("handles multiple validation errors", () => {
        const setError = vi.fn();
        const setErrorMessage = vi.fn();
        const error = new ValidationError([
            { path: ["email"], message: "Invalid email", code: "invalid_string", type: "string" },
            {
                path: ["password"],
                message: "Password too short",
                code: "too_small",
                type: "string",
            },
        ]);

        handleFormError(error, setError, setErrorMessage);

        expect(setError).toHaveBeenCalledTimes(2);
    });

    it("handles validation error with multiple path segments", () => {
        const setError = vi.fn();
        const setErrorMessage = vi.fn();
        const error = new ValidationError([
            {
                path: ["user", "email"],
                message: "Invalid email",
                code: "invalid_string",
                type: "string",
            },
        ]);

        handleFormError(error, setError, setErrorMessage);

        expect(setError).toHaveBeenCalledTimes(2);
    });
});
