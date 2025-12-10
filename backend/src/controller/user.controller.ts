import { Request, Response } from 'express';
import { z } from 'zod';

import { UserRepository } from '../database/repository/user.repository';
import { createUserSchema, updateUserSchema } from "@guessthesong/dto";

export class UserController{
    constructor(private readonly userRepository: UserRepository) {}

      // GET /users
    async getUsers(_req: Request, res: Response): Promise<void> {
        const users = await this.userRepository.getAllUsers();
        res.status(200).send({ users });
    }

    // GET /users/:id
    async getUserById(req: Request, res: Response): Promise<void> {
        const id = req.params.id;
        const user = await this.userRepository.getUserById(id);

        if (!user) {
        res.status(404).send({ errors: ['User not found'] });
        return;
        }

        res.status(200).send({ user });
    }

    async createUser(req: Request, res: Response): Promise<void> {
        const validateUser = createUserSchema.parse(req.body);

        const existingUser = await this.userRepository.getUserByEmail(validateUser.email);
        if (existingUser) {
        res.status(400).send({ errors: ['User already exists'] });
        return;
        }
        const createdUser = await this.userRepository.createUser(validateUser);

        res.status(201).send({ user: createdUser });
    }

    async updateUser(req: Request, res: Response): Promise<void> {
        const { id } = req.params;
        const validatedId = z
            .string()
            .uuid({
                message: 'Invalid user id format. Please provide a valid UUID.',
            })
        .parse(id);
        
        const validateUser = updateUserSchema.parse(req.body);

        const updatedUser = await this.userRepository.updateUser(validatedId,validateUser);

        res.send(updatedUser);
    }

    async deleteUser(req: Request, res: Response): Promise<void> {
        const { id } = req.params;
        const validatedId = z
        .string()
        .uuid({
            message: 'Invalid user id format. Please provide a valid UUID.',
        })
        .parse(id);

        const existingUser =
        await this.userRepository.getUserById(
            validatedId,
        );
        if (!existingUser) {
        res.status(404).json({ errors: ['user not found'] });
        return;
        }

        await this.userRepository.deleteUser(
        validatedId,
        );
        res.status(204).send({});
    }
}