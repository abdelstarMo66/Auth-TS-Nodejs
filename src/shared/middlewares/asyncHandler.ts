import {type Request, type Response, type NextFunction, type RequestHandler} from 'express';

type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<any> | any;

export const asyncHandler = (fn: AsyncRequestHandler): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction): void => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

// export const asyncHandler = (fn:any) => (req: Request, res: Response, next: NextFunction) => {
//     fn(req, res, next).catch((error:any) => {
//         next(error);
//     });
// }