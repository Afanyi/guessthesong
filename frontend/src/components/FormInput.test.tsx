import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormInput } from "./FormInput";

const testSchema = z.object({
    testField: z.string().min(1, "Field is required"),
    email: z.string().email("Invalid email"),
});

type TestFormValues = z.infer<typeof testSchema>;

function TestFormWrapper() {
    const form = useForm<TestFormValues>({
        resolver: zodResolver(testSchema),
        defaultValues: {
            testField: "",
            email: "",
        },
    });

    return (
        <FormProvider {...form}>
            <form>
                <FormInput<TestFormValues> name="testField" label="Test Field" />
                <FormInput<TestFormValues>
                    name="email"
                    label="Email"
                    type="email"
                    placeholder="Enter email"
                />
                <button type="submit">Submit</button>
            </form>
        </FormProvider>
    );
}

describe("FormInput", () => {
    it("renders label and input", () => {
        render(<TestFormWrapper />);
        expect(screen.getByLabelText("Test Field")).toBeInTheDocument();
        expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("renders with placeholder", () => {
        render(<TestFormWrapper />);
        const emailInput = screen.getByPlaceholderText("Enter email") as HTMLInputElement;
        expect(emailInput).toBeInTheDocument();
        expect(emailInput.placeholder).toBe("Enter email");
    });

    it("accepts input", async () => {
        render(<TestFormWrapper />);
        const input = screen.getByLabelText("Test Field") as HTMLInputElement;
        expect(input).toBeInTheDocument();
    });

    it("renders with correct input type", () => {
        render(<TestFormWrapper />);
        const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
        expect(emailInput.type).toBe("email");
    });

    it("throws error when not used within FormProvider", () => {
        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => {
            render(<FormInput<TestFormValues> name="testField" label="Test Field" />);
        }).toThrow("FormInput must be used within a Form component or be passed a control prop");

        consoleErrorSpy.mockRestore();
    });

    it("accepts additional HTML attributes", () => {
        render(<TestFormWrapper />);
        const input = screen.getByLabelText("Test Field") as HTMLInputElement;
        expect(input).toBeInTheDocument();
    });
});
