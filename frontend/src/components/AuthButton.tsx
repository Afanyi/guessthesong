import { useNavigate } from "react-router-dom";

import { Button, type ButtonProps } from "@/components/ui/button.tsx";
import { routes } from "@/utils/routes";
import { useAuth } from "@/providers/AuthProvider.tsx";

export const AuthButton = ({ variant = "outline", className, ...props }: ButtonProps) => {
    const navigate = useNavigate();
    const {
        isLoggedIn,
        actions: { onLogout },
    } = useAuth();

    if (!isLoggedIn) {
        return (
            <Button
                variant={variant}
                className={className}
                onClick={(e) => {
                    // Invoke any provided onClick then perform navigation
                    if (typeof props.onClick === "function") props.onClick(e);
                    navigate(routes.login);
                }}
                {...props}
            >
                Log In
            </Button>
        );
    }
    return (
        <Button
            variant={variant}
            className={className}
            onClick={(e) => {
                if (typeof props.onClick === "function") props.onClick(e);
                onLogout();
            }}
            {...props}
        >
            Log Out
        </Button>
    );
};
