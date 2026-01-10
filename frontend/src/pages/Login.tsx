import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Form } from "@/components/ui/form.tsx";
import { FormInput } from "@/components/FormInput.tsx";
import { handleFormError } from "@/utils/formErrorHandler.ts";
import { useAuth } from "@/providers/AuthProvider.tsx";

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const {
        actions: { onLogin },
    } = useAuth();

    const onSubmitLogin = async (data: LoginFormValues) => {
        setErrorMessage(null);
        setIsLoading(true);
        try {
            await onLogin(data);
        } catch (err) {
            handleFormError(err, form.setError, setErrorMessage);
        }
        setIsLoading(false);
    };

    return (
        <section className="max-w-3xl mx-auto p-6">
            <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-center">Sign in to your account</CardTitle>
                    </CardHeader>
                    <CardContent className={"space-y-6"}>
                        <Form {...form}>
                            <form
                                onSubmit={form.handleSubmit(onSubmitLogin)}
                                className={"space-y-6"}
                            >
                                <div className={"space-y-4"}>
                                    <FormInput<LoginFormValues>
                                        name={"email"}
                                        label={"E-Mail"}
                                        type={"email"}
                                        placeholder={"Enter your email"}
                                    />
                                    <FormInput<LoginFormValues>
                                        name={"password"}
                                        label={"Password"}
                                        type={"password"}
                                        placeholder={"Enter password"}
                                    />
                                </div>
                                {errorMessage && (
                                    <div className="text-destructive text-sm text-center">
                                        {errorMessage}
                                    </div>
                                )}
                                <Button type={"submit"} disabled={isLoading}>
                                    {isLoading ? "Signing In" : "Sign In"}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                    <CardFooter>
                        <Link
                            to="/auth/register"
                            className="font-medium text-primary hover:text-primary/90"
                        >
                            New here? Register
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        </section>
    );
};
