import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";

export class Jwt {
    constructor(
        private readonly secret: string,
        private readonly options: SignOptions
    ) {}

    /**
     * Generates a JWT token with the given payload.
     * @param payload - The payload to include in the JWT token.
     * @returns The generated JWT token as a string.
     */
    generateToken(payload: JwtUserData) {
        return jwt.sign(payload, this.secret, this.options);
    }

    /**
     * Verifies a JWT token and returns the decoded payload.
     * @param token - The JWT token to verify.
     * @returns The decoded payload if the token is valid.
     */
    verifyToken(token: string) {
        return jwt.verify(token, this.secret) as JwtToken;
    }
}

type JwtUserData = {
    id: string;
    email: string;
    username: string;
};

export type JwtToken = JwtUserData & JwtPayload;
