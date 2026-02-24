import type {Application} from "express";

import adminRoute from '../features/admin/route/adminRoute.ts';

class RoutesComposer {
    constructor(app: Application) {
        // app.use('/api/v1/config');
        app.use('/api/v1/admin', adminRoute);
        // app.use('/api/v1/userAuth');
        // app.use('/api/v1/user');
    }
}

export default RoutesComposer;