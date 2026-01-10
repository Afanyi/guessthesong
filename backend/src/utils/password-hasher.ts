import bcrypt from "bcrypt";

export class PasswordHasher {
    constructor(private readonly saltRounds: number) {}

    /**
     * Hashes a plain text password using bcrypt.
     * @param password - The plain text password to hash.
     * @returns A Promise that resolves to the hashed password.
     */
    async hashPassword(password: string) {
        return bcrypt.hash(password, this.saltRounds);
    }

    /**
     * Compares a plain text password with a hashed password to check if they match.
     * @param password - The plain text password to compare.
     * @param hash - The hashed password to compare against.
     * @returns A Promise that resolves to true if the passwords match, false otherwise.
     */
    async comparePasswordWithHash(password: string, hash: string) {
        try {
            return await bcrypt.compare(password, hash);
        } catch {
            return false;
        }
    }
}
