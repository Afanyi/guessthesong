import { useNavigate } from "react-router-dom";

import { createContext, type ReactNode, useCallback, useContext, useEffect } from "react";
import { routes } from "@/utils/routes";
import { useApiRequest } from "@/hooks/useApiRequest";
import { useLocalStorage } from "@/hooks/useLocalStorage.ts";

export type User = {
    id: string;
    email: string;
    username: string;
    iat: number;
    exp: number;
    iss: string;
};

export type LoginData = {
    email: string;
    password: string;
};
export type RegisterData = {
    username: string;
    email: string;
    password: string;
};

type AuthContext = {
    user: User | null;
    accessToken: string | null;
    isLoggedIn: boolean;
    actions: {
        onLogout: () => void;
        onLogin: (loginData: LoginData) => Promise<void>;
        onRegister: (registerData: RegisterData) => Promise<void>;
        onTokenUpdated: (accessToken: string) => void; // JWT updated
    };
};

export type ValidationErrorDetail = {
    code: string;
    minimum?: number;
    type: string;
    inclusive?: boolean;
    exact?: boolean;
    message: string;
    path: string[];
};

export class ValidationError extends Error {
    public errors: ValidationErrorDetail[];

    constructor(errors: ValidationErrorDetail[]) {
        super("Validation Error");
        this.name = "ValidationError";
        this.errors = errors;
    }
}

const authContext = createContext<AuthContext | null>(null);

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
                >(routes.api.login, "POST", {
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
                await apiRequest<
                    RegisterData,
                    {
                        user: unknown;
                    }
                >(routes.api.register, "POST", {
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

/**
 * Type guard to check if a given object conforms to the User type.
 * @param possibleUser - The object to be checked.
 * @returns True if the object is a User, false otherwise.
 */
const isUser = (possibleUser: Record<string, unknown> | null): possibleUser is User => {
    if (possibleUser === null) return false;

    return "id" in possibleUser && "email" in possibleUser && "username" in possibleUser;
};

/**
 * Custom hook to access the AuthContext.
 * @returns The AuthContext value.
 * @throws Error if used outside of an AuthProvider.
 */
export const useAuth = () => {
    const context = useContext(authContext);
    if (!context) {
        throw new Error("useAuth must be used within the AuthProvider");
    }
    return context;
};
