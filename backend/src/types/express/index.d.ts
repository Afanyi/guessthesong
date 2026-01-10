import type { DbUser } from "@guessthesong/dto";
import type { JwtToken } from "../../utils/jwt";

declare global {
    namespace Express {
        interface Request {
            token?: JwtToken;
            user?: DbUser;
        }
    }
}
