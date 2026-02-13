import { useNavigate } from "react-router-dom";

import { type ReactNode, useCallback, useEffect } from "react";
import { routes } from "@/lib/routes.ts";
import { useApiRequest } from "@/hooks/useApiRequest";
import { useLocalStorage } from "@/hooks/useLocalStorage.ts";
import type { User, LoginData, RegisterData } from "./auth.types.ts";
import { authContext, isUser } from "./useAuth.ts";

/**
 * Checks if the given token is expired.
 * @param token - The JWT token to check.
 * @returns True if the token is expired, false otherwise.
 */
const isTokenExpired = (token: string | null): boolean => {
    try {
        if (!token) return false;
        const payload = JSON.parse(atob(token.split(".")[1]));
        const exp = payload.exp * 1000;
        return Date.now() >= exp;
    } catch (e) {
        console.error("Unable to parse token", e);
        return true;
    }
};

/**
 * Clears all WebSocket tokens stored in sessionStorage.
 */
const clearWSToken = () => {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const key = sessionStorage.key(i);
        if (key?.startsWith("wsToken:")) sessionStorage.removeItem(key);
    }
};

/**
 * AuthProvider component that provides authentication context to its children.
 * @param children - The child components that will have access to the AuthContext.
 * @returns The AuthContext provider wrapping the children.
 */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [accessToken, setAccessToken] = useLocalStorage<string | null>("accessToken", null);

    const { apiRequest } = useApiRequest();
    const navigate = useNavigate();

    const onLogout = useCallback(() => {
        setAccessToken(null);
        clearWSToken();
        navigate(routes.home);
    }, [navigate, setAccessToken]);

    useEffect(() => {
        if (accessToken && isTokenExpired(accessToken)) {
            onLogout();
        }
    }, [accessToken, onLogout, setAccessToken]);

    const onLogin = useCallback(
        async ({ email, password }: LoginData) => {
            try {
                const res = await apiRequest<
                    LoginData,
                    {
                        accessToken: string;
                    }
                >("/auth/login", "POST", {
                    payload: { email, password },
                });

                setAccessToken(res.accessToken);
                navigate(routes.home);
            } catch (error) {
                console.error("Login API error:", error);
                throw new Error("Login failed. Please try again.");
            }
        },
        [apiRequest, navigate, setAccessToken]
    );

    const onRegister = useCallback(
        async (registerData: RegisterData) => {
            try {
                // Backend-DB/User-DTO kennt username, nicht firstName/lastName
                await apiRequest<RegisterData, unknown>("/auth/register", "POST", {
                    payload: {
                        email: registerData.email,
                        password: registerData.password,
                        username: registerData.username,
                    },
                });

                const loginData: LoginData = {
                    email: registerData.email,
                    password: registerData.password,
                };
                await onLogin(loginData);
            } catch (error) {
                console.error("Registration API error:", error);
                throw new Error("Registration failed. Please try again.");
            }
        },
        [apiRequest, onLogin]
    );

    const onTokenUpdated = useCallback(
        (newToken: string) => {
            setAccessToken(newToken);
        },
        [setAccessToken]
    );

    const userPayload = accessToken ? JSON.parse(atob(accessToken.split(".")[1])) : null;

    let user: User | null = null;
    if (isUser(userPayload)) {
        user = userPayload;
    }

    return (
        <authContext.Provider
            value={{
                accessToken,
                isLoggedIn: accessToken !== null,
                user,
                actions: {
                    onLogin,
                    onRegister,
                    onLogout,
                    onTokenUpdated,
                },
            }}
        >
            {children}
        </authContext.Provider>
    );
};
