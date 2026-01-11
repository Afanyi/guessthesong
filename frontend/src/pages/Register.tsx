import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { FormInput } from "@/components/FormInput";
import { handleFormError } from "@/utils/formErrorHandler";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider";

const registerSchema = z.object({
    username: z.string().min(1, "Username is required"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
    const {
        actions: { onRegister },
    } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            username: "",
            email: "",
            password: "",
        },
    });

    const onSubmit = async (values: RegisterFormValues) => {
        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            await onRegister(values);
        } catch (error) {
            handleFormError(error, form.setError, setErrorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="max-w-3xl mx-auto p-6">
            <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-center">Register</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.handleSubmit(onSubmit)(e);
                                }}
                                className="space-y-6"
                            >
                                <div className="space-y-4">
                                    <FormInput
                                        name="username"
                                        label="Username"
                                        placeholder="Enter username"
                                    />
                                    <FormInput
                                        name="email"
                                        label="Email"
                                        type="email"
                                        placeholder="Enter email"
                                    />
                                    <FormInput
                                        name="password"
                                        label="Password"
                                        type="password"
                                        placeholder="Enter password"
                                    />
                                </div>

                                {errorMessage && (
                                    <div className="text-destructive text-sm text-center">
                                        {errorMessage}
                                    </div>
                                )}

                                <Button type="submit" className="w-full" disabled={isSubmitting}>
                                    {isSubmitting ? "Registering..." : "Register"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                    <CardFooter className="flex justify-center">
                        <Link
                            to={routes.login}
                            className="font-medium text-primary hover:text-primary/90"
                        >
                            Already have an account? Log in
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </section>
    );
};
