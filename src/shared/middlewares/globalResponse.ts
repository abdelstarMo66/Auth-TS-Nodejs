import {type Response} from 'express';

function globalResponse(res: Response, {statusCode, message, data}: {
    statusCode: number,
    message: string,
    data: any
}): Response {
    return res.status(statusCode).json({
        status: 'success',
        statusCode,
        message,
        data,
        timestamp: new Date().toISOString(),
    });
}

export {globalResponse};