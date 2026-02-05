import { Jwt } from "../utils/jwt";
import { PasswordHasher } from "../utils/password-hasher";
import { UserRepository } from "../database/repository/user.repository";
import { createUserSchema, loginSchema } from "@guessthesong/dto";
import type { z } from "zod";

export type CreateUserRequest = z.infer<typeof createUserSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;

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
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly jwt: Jwt
    ) {}

    async registerUser(data: CreateUserRequest): Promise<RegisterResponse> {
        const existingUser = await this.userRepository.getUserByEmail(data.email);
        if (existingUser) {
            throw new Error("User already exists");
        }

        const hashedPassword = await this.passwordHasher.hashPassword(data.password);

        const created = await this.userRepository.createUser({
            ...data,
            password: hashedPassword,
        });

        const createdUser = Array.isArray(created) ? created[0] : created;

        return { user: createdUser };
    }

    async loginUser(data: LoginRequest): Promise<LoginResponse> {
        const user = await this.userRepository.getUserByEmail(data.email);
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
