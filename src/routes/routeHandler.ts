import type {Request, Response, NextFunction} from "express";

import ApiError from "../shared/utils/apiError.ts";

export class RouteHandler {
    public static notFoundRoute(req: Request, _res: Response, next: NextFunction) {
        next(new ApiError(`Can't find this route: ${req.originalUrl}`, 404));
    }
}