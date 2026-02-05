import { useContext } from "react";
import { createContext } from "react";
import type { User, LoginData, RegisterData } from "./auth.types.ts";

type AuthContext = {
    user: User | null;
    accessToken: string | null;
    isLoggedIn: boolean;
    actions: {
        onLogout: () => void;
        onLogin: (loginData: LoginData) => Promise<void>;
        onRegister: (registerData: RegisterData) => Promise<void>;
        onTokenUpdated: (accessToken: string) => void;
    };
};

export const authContext = createContext<AuthContext | null>(null);

/**
 * Type guard to check if a given object conforms to the User type.
 * @param possibleUser - The object to be checked.
 * @returns True if the object is a User, false otherwise.
 */
export const isUser = (possibleUser: Record<string, unknown> | null): possibleUser is User => {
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
