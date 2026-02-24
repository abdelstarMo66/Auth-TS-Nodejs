import {body, param, type ValidationChain} from "express-validator";
import ApiError from "../../../shared/utils/apiError.ts";
import {ADMIN_ROLES} from "../../../shared/utils/enums.ts";

class AdminValidator {
    loginValidation(): ValidationChain[] {
        return [
            body('userName')
                .notEmpty()
                .withMessage('userName is required')
                .bail()
                .isString()
                .withMessage('userName must be a string')
                .bail()
                .isLength({min: 1})
                .withMessage('userName cannot be empty'),

            body('password')
                .notEmpty()
                .withMessage('password is required')
                .bail()
                .isString()
                .withMessage('password must be a string')
                .bail()
                .isLength({min: 1})
                .withMessage('password cannot be empty'),
        ];
    }

    createValidation() {
        return [
            body('name')
                .notEmpty()
                .withMessage('name is required')
                .bail()
                .isString()
                .withMessage('name must be a string')
                .bail()
                .isLength({min: 2, max: 80})
                .withMessage('name must be between 2 and 80 characters'),

            body('userName')
                .notEmpty()
                .withMessage('userName is required')
                .bail()
                .isString()
                .withMessage('userName must be a string')
                .bail()
                .isLength({min: 1})
                .withMessage('userName cannot be empty')
                .bail()
                .isLowercase()
                .withMessage('userName must be lowercase'),

            body('password')
                .notEmpty()
                .withMessage('password is required')
                .bail()
                .isString()
                .withMessage('password must be a string')
                .bail()
                .isLength({min: 8})
                .withMessage('password must be at least 8 characters')
                .bail()
                .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/)
                .withMessage('password must contain at least 8 characters, including uppercase, lowercase, number, and special character'),

            body('phone')
                .notEmpty()
                .withMessage('phone is required')
                .bail()
                .isString()
                .withMessage('phone must be a string')
                .bail()
                .isLength({min: 10, max: 15})
                .withMessage('phone must be between 10 and 15 characters'),

            body('gender')
                .notEmpty()
                .withMessage('gender is required')
                .bail()
                .isIn(['male', 'female'])
                .withMessage('gender must be either male or female'),

            body('adminRole')
                .notEmpty()
                .withMessage('adminRole is required')
                .bail()
                .isIn([ADMIN_ROLES.MANAGER, ADMIN_ROLES.WORKER])
                .withMessage(`adminRole must be either ${ADMIN_ROLES.MANAGER} or ${ADMIN_ROLES.WORKER}`),
        ];
    }

    adminValidation() {
        return [
            param('adminId')
                .isMongoId()
                .withMessage('adminId must be a valid MongoDB ObjectId'),
        ];
    }

    resetPasswordValidation() {
        return [
            body('newPassword')
                .notEmpty()
                .withMessage('password must not be empty')
                .bail()
                .isLength({min: 8})
                .withMessage('password too short, please enter password at least 8 characters')
                .bail()
                .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#@$!%*?&])[A-Za-z\d#@$!%*?&]{8,}$/, 'i')
                .withMessage('password must be have 8 or more characters, Upper & lower case letters, numbers, and at least one symbol like \'!@#$%^&*\'')
                .bail()
                .custom((password, {req}) => {
                    const {confirmNewPassword} = req.body;

                    if (password !== confirmNewPassword) {
                        return Promise.reject(new ApiError('password confirmation incorrect', 400));
                    }
                    return true;
                }),

            body('confirmNewPassword')
                .notEmpty()
                .withMessage('password confirmation required'),
        ];
    }
}

export default new AdminValidator();
