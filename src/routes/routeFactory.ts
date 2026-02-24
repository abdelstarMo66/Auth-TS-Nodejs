// import type { RequestHandler, Router } from "express";
// import type { RouteDefinition, RouteFactoryInterface } from "./routeFactoryInterface.ts";
//
// class RouteFactory implements RouteFactoryInterface {
//     createRoute(
//         method: RouteDefinition["method"] = "get",
//         path: string = "",
//         middlewares: RequestHandler[] = [],
//         handler: RequestHandler
//     ): RouteDefinition {
//         return { method, path, middlewares, handler };
//     }
//
//     registerRoute(router: Router, route: RouteDefinition): void {
//         router[route.method](route.path, ...route.middlewares, route.handler);
//     }
//
//     registerRoutes(router: Router, routes: RouteDefinition[]): void {
//         routes.forEach((route) => this.registerRoute(router, route));
//     }
// }
//
// export default new RouteFactory();