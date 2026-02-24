// import type {RequestHandler, Router} from "express";
// import type { ValidationChain } from "express-validator";
//
// type HttpMethod = "get" | "post" | "put" | "patch" | "delete";
//
// export interface RouteDefinition {
//     method: HttpMethod;
//     path: string;
//     middlewares: (RequestHandler | ValidationChain)[];
//     handler: RequestHandler;
// }
//
//
// export interface RouteFactoryInterface {
//     createRoute(
//         method?: string,
//         path?: string,
//         middlewares?: (RequestHandler | ValidationChain)[],
//         handler?: RequestHandler | null
//     ): RouteDefinition;
//
//     registerRoute(router: Router, route: RouteDefinition): void;
//
//     registerRoutes(router: Router, routes: RouteDefinition[]): void;
// }