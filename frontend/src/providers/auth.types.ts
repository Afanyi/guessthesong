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
