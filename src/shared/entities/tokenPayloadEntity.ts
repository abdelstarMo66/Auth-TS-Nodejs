import {ACCOUNT_ROLES, TOKEN_TYPES} from "../utils/enums.ts";
import type {JwtPayload} from "jsonwebtoken";

export interface TokenPayloadProps extends JwtPayload{
    loggedId: string;
    role: ACCOUNT_ROLES;
    tokenType: TOKEN_TYPES;
    tokenVersion: number;
}

export class TokenPayloadEntity {
    protected loggedId: string;
    protected role: ACCOUNT_ROLES;
    protected tokenType: TOKEN_TYPES;
    protected tokenVersion: number;

    public constructor({loggedId, role, tokenType, tokenVersion}: TokenPayloadProps) {
        this.loggedId = loggedId;
        this.role = role;
        this.tokenType = tokenType;
        this.tokenVersion = tokenVersion;
    }

    public toJSON() {
        return {
            loggedId: this.loggedId,
            role: this.role,
            tokenType: this.tokenType,
            tokenVersion: this.tokenVersion,
        };
    }

}