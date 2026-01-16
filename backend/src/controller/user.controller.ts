import { Request, Response } from "express";
import { z } from "zod";

import { Jwt } from "../utils/jwt";
import { UserRepository } from "../database/repository/user.repository";
import { createUserSchema, updateUserSchema } from "@guessthesong/dto";

export class UserController {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly jwt: Jwt
    ) {}

    // GET /users
    async getUsers(_req: Request, res: Response): Promise<void> {
        const users = await this.userRepository.getAllUsers();
        res.status(200).send({ users });
    }

    // GET /users/:id
    async getUserById(req: Request, res: Response): Promise<void> {
        const id = z.string().parse(req.params.id);
        const user = await this.userRepository.getUserById(id);

        if (!user) {
            res.status(404).send({ errors: ["User not found"] });
            return;
        }

        res.status(200).send({ user });
    }

    // GET /users/username/:username/id
    async getUserIdByUsername(req: Request, res: Response): Promise<void> {
        const username = z.string().min(1).parse(req.params.username);

        const userId = await this.userRepository.getUserIdByUsername(username);

        if (!userId) {
            res.status(404).send({ errors: ["User not found"] });
            return;
        }

        res.status(200).send({ userId });
    }

    async createUser(req: Request, res: Response): Promise<void> {
        const validateUser = createUserSchema.parse(req.body);

        const existingUser = await this.userRepository.getUserByEmail(validateUser.email);
        if (existingUser) {
            res.status(400).send({ errors: ["User already exists"] });
            return;
        }

        const avatarStyle = validateUser.avatarStyle ?? "adventurer";

        const avatarSeed = validateUser.avatarSeed ?? validateUser.username;

        const createdUser = await this.userRepository.createUser({
            ...validateUser,
            avatarStyle,
            avatarSeed,
        });

        res.status(201).send({ user: createdUser });
    }

    // PUT /users
    async updateUser(req: Request, res: Response): Promise<void> {
        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }
        const id = req.user.id;

        const validateUser = updateUserSchema.parse(req.body);

        const avatarStyle = req.body?.avatarStyle as string | undefined;
        const avatarSeed = req.body?.avatarSeed as string | undefined;

        const updatedUser = await this.userRepository.updateUser(id, {
            ...validateUser,
            ...(avatarStyle ? { avatarStyle } : {}),
            ...(avatarSeed ? { avatarSeed } : {}),
        } as any);

        // Create new token with updated user info for client
        const accessToken = this.jwt.generateToken({
            email: updatedUser.email,
            id: updatedUser.id,
            username: updatedUser.username,
        });

        res.status(200).send({ user: updatedUser, accessToken });
    }

    // DELETE /users
    async deleteUser(req: Request, res: Response): Promise<void> {
        if (!req.user) {
            res.status(401).json({ errors: ["No or invalid authorization provided"] });
            return;
        }
        const id = req.user.id;

        const existingUser = await this.userRepository.getUserById(id);
        if (!existingUser) {
            res.status(404).json({ errors: ["User not found"] });
            return;
        }

        await this.userRepository.deleteUser(id);
        res.sendStatus(204);
    }
}
