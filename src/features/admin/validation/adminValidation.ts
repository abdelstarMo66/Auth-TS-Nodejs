import AdminValidator from "../service/adminValidator.ts";

export class AdminValidation {
    loginValidation() {
       return AdminValidator.loginValidation();
    }

    createValidation() {
        return AdminValidator.createValidation();
    }

    adminValidation() {
        return AdminValidator.adminValidation();
    }

    resetPasswordValidation() {
        return AdminValidator.resetPasswordValidation();
    }
}