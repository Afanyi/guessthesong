import { eq } from "drizzle-orm";
import { Jwt } from "../utils/jwt";
import { user } from "../database/schema/user.schema";
import { UpdateUserRequest, type UpdateUserResponse } from "@guessthesong/dto";
import { Database } from "src/database";

export class UserService {
    constructor(
        private readonly db: Database,
        private readonly jwt: Jwt
    ) {}

    async updateUser(userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> {
        const [updatedUser] = await this.db
            .update(user)
            .set(data)
            .where(eq(user.id, userId))
            .returning();

        const accessToken = this.jwt.generateToken({
            email: updatedUser.email,
            id: updatedUser.id,
            username: updatedUser.username,
        });

        return { user: updatedUser, accessToken };
    }

    async deleteUser(userId: string): Promise<void> {
        const existingUser = await this.db.query.user.findFirst({
            where: (user, { eq }) => eq(user.id, userId),
        });

        if (!existingUser) {
            throw new Error("User not found");
        }

        await this.db.delete(user).where(eq(user.id, userId)).returning();
    }
}
