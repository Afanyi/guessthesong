import { z } from "zod";

import { Jwt } from "../utils/jwt";
import { UserRepository } from "../database/repository/user.repository";
import {
    createUserSchema,
    updateUserSchema,
    type CreateUserRequest,
    type UpdateUserRequest,
} from "@guessthesong/dto";

export interface UserData {
    id: string;
    username: string;
    email: string;
    avatarStyle: string;
    avatarSeed: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface GetUsersResponse {
    users: UserData[];
}

export interface GetUserResponse {
    user: UserData;
}

export interface GetUserIdResponse {
    userId: string;
}

export interface CreateUserResponse {
    user: UserData;
}

export interface UpdateUserResponse {
    user: UserData;
    accessToken: string;
}

const idSchema = z.string().uuid({
    message: "Invalid user id format. Please provide a valid UUID.",
});

const usernameSchema = z.string().min(1, {
    message: "Invalid username format. Please provide a valid username.",
});

export class UserService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly jwt: Jwt
    ) {}

    async getUsers(): Promise<GetUsersResponse> {
        const users = await this.userRepository.getAllUsers();
        return { users };
    }

    async getUserById(id: string): Promise<GetUserResponse> {
        const parsedId = idSchema.parse(id);
        const user = await this.userRepository.getUserById(parsedId);

        if (!user) {
            throw new Error("User not found");
        }

        return { user };
    }

    async getUserIdByUsername(username: string): Promise<GetUserIdResponse> {
        const parsedUsername = usernameSchema.parse(username);
        const userId = await this.userRepository.getUserIdByUsername(parsedUsername);

        if (!userId) {
            throw new Error("User not found");
        }

        return { userId };
    }

    async createUser(data: CreateUserRequest): Promise<CreateUserResponse> {
        const validateUser = createUserSchema.parse(data);

        const existingUser = await this.userRepository.getUserByEmail(validateUser.email);
        if (existingUser) {
            throw new Error("User already exists");
        }

        const avatarStyle = validateUser.avatarStyle ?? "adventurer";
        const avatarSeed = validateUser.avatarSeed ?? validateUser.username;

        const createdUser = await this.userRepository.createUser({
            ...validateUser,
            avatarStyle,
            avatarSeed,
        });

        return { user: createdUser };
    }

    async updateUser(userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> {
        const parsedUserId = idSchema.parse(userId);
        const validateUser = updateUserSchema.parse(data);

        const updatedUser = await this.userRepository.updateUser(parsedUserId, validateUser);

        const accessToken = this.jwt.generateToken({
            email: updatedUser.email,
            id: updatedUser.id,
            username: updatedUser.username,
        });

        return { user: updatedUser, accessToken };
    }

    async deleteUser(userId: string): Promise<void> {
        const parsedUserId = idSchema.parse(userId);
        const existingUser = await this.userRepository.getUserById(parsedUserId);

        if (!existingUser) {
            throw new Error("User not found");
        }

        await this.userRepository.deleteUser(parsedUserId);
    }
}
