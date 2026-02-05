import { Jwt } from "../utils/jwt";
import { UserRepository } from "../database/repository/user.repository";
import {
    createUserSchema,
    updateUserSchema,
    userIdSchema,
    usernameSchema,
    type CreateUserRequest,
    type UpdateUserRequest,
    type GetUsersResponse,
    type GetUserResponse,
    type GetUserIdResponse,
    type CreateUserResponse,
    type UpdateUserResponse,
} from "@guessthesong/dto";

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
        const parsedId = userIdSchema.parse(id);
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
        const parsedUserId = userIdSchema.parse(userId);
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
        const parsedUserId = userIdSchema.parse(userId);
        const existingUser = await this.userRepository.getUserById(parsedUserId);

        if (!existingUser) {
            throw new Error("User not found");
        }

        await this.userRepository.deleteUser(parsedUserId);
    }
}
