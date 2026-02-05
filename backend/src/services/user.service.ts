import { Jwt } from "../utils/jwt";
import { UserRepository } from "../database/repository/user.repository";
import { UpdateUserRequest, type UpdateUserResponse } from "@guessthesong/dto";

export class UserService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly jwt: Jwt
    ) {}

    async updateUser(userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> {
        const updatedUser = await this.userRepository.updateUser(userId, data);

        const accessToken = this.jwt.generateToken({
            email: updatedUser.email,
            id: updatedUser.id,
            username: updatedUser.username,
        });

        return { user: updatedUser, accessToken };
    }

    async deleteUser(userId: string): Promise<void> {
        const existingUser = await this.userRepository.getUserById(userId);

        if (!existingUser) {
            throw new Error("User not found");
        }

        await this.userRepository.deleteUser(userId);
    }
}
