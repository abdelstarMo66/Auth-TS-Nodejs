import {type Response, type Request, type NextFunction} from 'express';
import {Result, validationResult, type ValidationError} from 'express-validator';

import {logger} from '../utils/logger.ts';
import ApiError from "../utils/apiError.ts";

class ValidationErrorExtractor {
    public extractErrors(expressValidatorResult: { array: () => any[]; }) {
        return expressValidatorResult.array().map((err) => ({
            field: err.param,
            message: err.msg,
        }));
    }
}

class ValidationErrorLogger {
    public logErrors(errors: any) {
        logger.warn('Validation errors:', errors);
    }
}

class ValidationHandler {
    private _extractor: ValidationErrorExtractor;
    private _errorLogger: ValidationErrorLogger;

    public constructor(extractor: ValidationErrorExtractor, errorLogger: ValidationErrorLogger) {
        this._extractor = extractor;
        this._errorLogger = errorLogger;
    }

    public processValidationResult(result: Result<ValidationError>) {
        if (result.isEmpty()) {
            return {isValid: true};
        }

        const errors = this._extractor.extractErrors(result);
        this._errorLogger.logErrors(errors);

        return {
            isValid: false,
            errors,
            firstError: result.array()[0],
        };
    }
}

const extractor = new ValidationErrorExtractor();
const errorLogger = new ValidationErrorLogger();
const validationHandler = new ValidationHandler(extractor, errorLogger);

export const handleValidationResult = (req: Request, _res: Response, next: NextFunction): void => {
    const errors = validationResult(req);
    const {isValid, firstError} = validationHandler.processValidationResult(errors);

    if (!isValid) {
        return next(new ApiError(firstError?.msg, 400));
    }

    next();
};
