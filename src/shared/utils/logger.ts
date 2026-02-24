import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";

import {config} from '../config/config.ts';

const SERVICE_NAME: string = 'motorya-api';

export const logger = winston.createLogger({
    level: config.LOG_LEVEL,
    format: winston.format.combine(
        winston.format.timestamp({format: "YYYY-MM-DD HH:mm:ss"}),
        winston.format.errors({stack: true}),
        winston.format.json(),
    ),
    defaultMeta: {service: SERVICE_NAME},
    transports: [
        new DailyRotateFile({
            filename: 'logs/error-%DATE%.log',
            datePattern: 'YYYY-MM-DD',
            level: 'error',
            zippedArchive: true,
            maxSize: '5m',
            maxFiles: '14d',
        }),
        new DailyRotateFile({
            filename: 'logs/combined-%DATE%.log',
            datePattern: 'YYYY-MM-DD',
            zippedArchive: true,
            maxSize: '5m',
            maxFiles: '14d',
        }),
    ],
});

if (config.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
        format: winston.format.simple(),
    }))
}