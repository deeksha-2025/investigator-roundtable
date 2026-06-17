import { FastifyInstance } from "fastify";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import {
  createRouteController,
  getRoutesController,
  optimizeRouteController,
} from "./route.controller.js";

export async function routeRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  app.post("/", createRouteController);

  app.get("/investigation/:investigationId", getRoutesController);

  app.get("/optimize/:routePlanId", optimizeRouteController);
}
