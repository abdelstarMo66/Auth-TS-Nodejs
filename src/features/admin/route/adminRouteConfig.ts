import {Router} from "express";

import type {AdminController} from "../controller/adminController.ts";
import type {AdminValidation} from "../validation/adminValidation.ts";
import {handleValidationResult} from '../../../shared/services/validationService.ts';
import {HandleAllowed} from '../../../shared/middlewares/handleAllowed.ts';

class AdminRouteConfig {
    private readonly router: Router;
    private readonly adminValidation: AdminValidation;
    private readonly adminController: AdminController;

    constructor(router: Router, adminController: AdminController, adminValidation: AdminValidation) {
        this.router = router;
        this.adminController = adminController;
        this.adminValidation = adminValidation;
    }


    loginRoute() {
        return this.router.post('/login',
            this.adminValidation.loginValidation(),
            handleValidationResult,
            this.adminController.login
        )
    }

    createRoute() {
        return this.router.post('/',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminController.uploadProfileImage,
            this.adminValidation.createValidation(),
            handleValidationResult,
            this.adminController.uploadToCloudinary,
            this.adminController.create
        );
    }

    getProfileRoute() {
        return this.router.get('/profile',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.allowWorkerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminController.getProfile
        );
    }

    getAllRoute() {
        return this.router.get('/',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminController.getAll
        );
    }

    updateRoute() {
        return this.router.patch('/:adminId',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminValidation.adminValidation(),
            handleValidationResult,
            this.adminController.update
        );
    }

    deleteRoute() {
        return this.router.delete('/:adminId',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminValidation.adminValidation(),
            handleValidationResult,
            this.adminController.delete
        );
    }

    blockRoute() {
        return this.router.post('/block/:adminId',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminValidation.adminValidation(),
            handleValidationResult,
            this.adminController.block
        );
    }

    activateRoute() {
        return this.router.post('/active/:adminId',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminValidation.adminValidation(),
            handleValidationResult,
            this.adminController.active
        );
    }

    resetPasswordRoute() {
        return this.router.patch('/resetPassword/:adminId',
            HandleAllowed.allowManagerAdmin(),
            HandleAllowed.permissionValidate(),
            this.adminValidation.adminValidation(),
            this.adminValidation.resetPasswordValidation(),
            handleValidationResult,
            this.adminController.resetPassword
        );
    }
}

export default AdminRouteConfig;