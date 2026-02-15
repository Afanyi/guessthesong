import { Jwt } from "../utils/jwt";
import { PasswordHasher } from "../utils/password-hasher";
import { user } from "../database/schema/user.schema";
import type { CreateUserRequest, LoginRequest } from "@guessthesong/dto";
import { Database } from "src/database";

export interface RegisterResponse {
    user: {
        id: string;
        email: string;
        username: string;
    };
}

export interface LoginResponse {
    accessToken: string;
}

export class AuthService {
    constructor(
        private readonly db: Database,
        private readonly passwordHasher: PasswordHasher,
        private readonly jwt: Jwt
    ) {}

    async registerUser(data: CreateUserRequest): Promise<void> {
        const existingUser = await this.db.query.user.findFirst({
            where: (user, { eq }) => eq(user.email, data.email),
        });
        if (existingUser) {
            throw new Error("User already exists");
        }

        const hashedPassword = await this.passwordHasher.hashPassword(data.password);

        await this.db.insert(user).values({
            ...data,
            password: hashedPassword,
        });
    }

    async loginUser(data: LoginRequest): Promise<LoginResponse> {
        const user = await this.db.query.user.findFirst({
            where: (user, { eq }) => eq(user.email, data.email),
        });
        if (!user) {
            throw new Error("Invalid credentials");
        }

        const ok = await this.passwordHasher.comparePasswordWithHash(data.password, user.password);
        if (!ok) {
            throw new Error("Invalid credentials");
        }

        const token = this.jwt.generateToken({
            email: user.email,
            id: user.id,
            username: user.username,
        });

        return { accessToken: token };
    }
}
