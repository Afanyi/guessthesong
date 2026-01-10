import { Request, Response } from "express";

import { Jwt } from "../utils/jwt";
import { PasswordHasher } from "../utils/password-hasher";
import { UserRepository } from "../database/repository/user.repository";
import { createUserSchema, loginSchema } from "@guessthesong/dto";

export class AuthController {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly jwt: Jwt
    ) {}

    /**
     * Registers a new user by hashing their password and storing their details in the database.
     * @param req - The Express request object containing the user registration data.
     * @param res - The Express response object used to send back the created user or error messages.
     * @returns A Promise that resolves when the response is sent.
     */
    async registerUser(req: Request, res: Response): Promise<void> {
        const data = await createUserSchema.parseAsync(req.body);

        const existingUser = await this.userRepository.getUserByEmail(data.email);
        if (existingUser) {
            res.status(400).send({ errors: ["User already exists"] });
            return;
        }

        const hashedPassword = await this.passwordHasher.hashPassword(data.password);

        const created = await this.userRepository.createUser({
            ...data,
            password: hashedPassword,
        });

        // NOTE: repo currently returns an array (hard coded user solution); normalize without refactoring repo. -> refactor in future
        const createdUser = Array.isArray(created) ? created[0] : created;

        res.status(201).send({ user: createdUser });
    }

    /**
     * Logs in a user by verifying their credentials and returns a JWT token upon successful authentication.
     * @param req - The Express request object containing the login credentials.
     * @param res - The Express response object used to send back the JWT token or error messages.
     * @returns A Promise that resolves when the response is sent.
     */
    async loginUser(req: Request, res: Response): Promise<void> {
        const data = loginSchema.parse(req.body);

        const user = await this.userRepository.getUserByEmail(data.email);
        if (!user) {
            res.status(401).json({ errors: ["Invalid credentials"] });
            return;
        }

        const ok = await this.passwordHasher.comparePasswordWithHash(data.password, user.password);
        if (!ok) {
            res.status(401).send({ errors: ["Invalid credentials"] });
            return;
        }

        const token = this.jwt.generateToken({
            email: user.email,
            id: user.id,
            username: user.username,
        });

        res.status(200).send({ accessToken: token });
    }
}
