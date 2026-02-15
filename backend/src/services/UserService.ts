import { eq } from "drizzle-orm";

import { UpdateUserRequest, type UpdateUserResponse } from "@guessthesong/dto";

import { Database } from "src/database";
import { Jwt } from "../utils/jwt";
import { PasswordHasher } from "../utils/password-hasher";
import { user } from "../database/schema/user.schema";

export class UserService {
    constructor(
        private readonly db: Database,
        private readonly jwt: Jwt,
        private readonly passwordHasher: PasswordHasher
    ) {}

    async updateUser(userId: string, data: UpdateUserRequest): Promise<UpdateUserResponse> {
        const updateData: UpdateUserRequest = { ...data };
        if (updateData.password) {
            updateData.password = await this.passwordHasher.hashPassword(updateData.password);
        }

        const [updatedUser] = await this.db
            .update(user)
            .set(updateData)
            .where(eq(user.id, userId))
            .returning();

        // never return password hash to the client
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _password, ...safeUser } = updatedUser;

        const accessToken = this.jwt.generateToken({
            email: safeUser.email,
            id: safeUser.id,
            username: safeUser.username,
        });

        return { user: safeUser, accessToken };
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
