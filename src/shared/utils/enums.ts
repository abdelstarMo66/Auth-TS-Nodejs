export const ACCOUNT_ROLES = {
    USER: "user",
    ADMIN: "admin",
} as const;

export type ACCOUNT_ROLES = typeof ACCOUNT_ROLES[keyof typeof ACCOUNT_ROLES];

export const ADMIN_ROLES = {
    MANAGER: "manager",
    WORKER: "worker",
} as const;

export type ADMIN_ROLES = typeof ADMIN_ROLES[keyof typeof ADMIN_ROLES];

export const TOKEN_TYPES = {
    EMAIL_VERIFICATION: "email_verification",
    BROWSER: "browser",
} as const;

export type TOKEN_TYPES = typeof TOKEN_TYPES[keyof typeof TOKEN_TYPES];