import type { Path, UseFormSetError } from "react-hook-form";

import { ValidationError } from "@/providers/AuthProvider";

export const handleFormError = <T extends object>(
    error: unknown,
    setError: UseFormSetError<T>,
    setErrorMessage: (message: string | null) => void
) => {
    if (error instanceof ValidationError) {
        error.errors.forEach((err) => {
            if (err.path && err.path.length > 0) {
                // Set error for each path segment
                err.path.forEach((segment) => {
                    setError(segment as Path<T>, {
                        type: "server",
                        message: err.message,
                    });
                });
            } else {
                setErrorMessage(err.message);
            }
        });
    } else if (error instanceof Error) {
        setErrorMessage(error.message);
    } else {
        setErrorMessage("An unexpected error occurred. Please try again.");
    }
};
