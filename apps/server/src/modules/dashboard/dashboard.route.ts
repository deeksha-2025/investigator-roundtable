import { FastifyInstance } from "fastify";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import { getDashboardSummaryController } from "./dashboard.controller.js";

export async function dashboardRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  app.get("/summary", getDashboardSummaryController);
}
