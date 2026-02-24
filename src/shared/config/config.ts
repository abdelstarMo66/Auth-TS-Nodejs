import dotenv from 'dotenv';

dotenv.config();

interface Config {
    JWT_SECRET_KEY: string;
    JWT_EXPIRE_TIME: number;
    MONGO_URL: string;
    CLOUD_NAME: string;
    API_KEY: string;
    PORT: number;
    API_SECRET_KEY: string;
    NODE_ENV: string;
    LOG_LEVEL: 'info' | 'debug';
    NPM_PACKAGE_VERSION: string,
    SHUTDOWN_TIMEOUT: number,
}

export const config: Config = {
    JWT_SECRET_KEY: String(process.env["JWT_SECRET_KEY"]),
    JWT_EXPIRE_TIME: Number(process.env["JWT_EXPIRE_TIME"]),
    MONGO_URL: String(process.env["MONGO_URL"]),
    CLOUD_NAME: String(process.env["CLOUD_NAME"]),
    API_KEY: String(process.env["API_KEY"]),
    API_SECRET_KEY: String(process.env["API_SECRET"]),
    PORT: 2026,
    NODE_ENV: 'development',
    LOG_LEVEL: 'debug',
    NPM_PACKAGE_VERSION: '1.0.0',
    SHUTDOWN_TIMEOUT: 30000,
}