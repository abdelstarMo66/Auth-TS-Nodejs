import {Model} from "mongoose";
import {logger} from "../utils/logger.ts";
import ApiError from "../utils/apiError.ts";
import type {TokenPayloadProps} from "../entities/tokenPayloadEntity.ts";

export class AuthenticationService<T> {
    private readonly _model: Model<T>;

    constructor(model: Model<T>) {
        this._model = model;
    }

    public async validateAuthenticate(id: string) {
        const result = await this._model.findById(id);

        if (!result) {
            logger.warn(`not result found is id: ${id}`);
            throw new ApiError("not found result", 404);
        }

        if ("isEmailVerified" in result && !result.isEmailVerified) {
            throw new ApiError("Account not activated. Please verify your email", 400);
        }

        if ("isBlocked" in result && result.isBlocked) {
            logger.warn(`Blocked user attempted access: ${id}`);
            throw new ApiError("Your account is blocked", 403);
        }

        return result;
    }

    public validateTokenVersion(decode: TokenPayloadProps, tokenVersion: number) {
        if (decode.tokenVersion !== tokenVersion) {
            logger.warn(`Invalid token version for user: ${decode.loggedId}`);
            throw new ApiError('Token is invalid', 401);
        }
    }

    public validatePasswordChange(
        loggedUser: { passwordChangedAt?: Date},
        decode: TokenPayloadProps
    ) {
        if (loggedUser.passwordChangedAt && decode.iat) {
            const passwordChangedTime = Math.floor(
                loggedUser.passwordChangedAt.getTime() / 1000
            );

            if (passwordChangedTime > decode.iat) {
                logger.warn(
                    `Password changed after token issued for user: ${decode.loggedId}`
                );
                throw new ApiError(
                    "Password changed recently. Please login again",
                    401
                );
            }
        }
    }
}