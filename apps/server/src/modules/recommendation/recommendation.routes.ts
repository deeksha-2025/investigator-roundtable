import { FastifyInstance } from "fastify";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import {
  generateRecommendationController,
  getRecommendationController,
} from "./recommendation.controller.js";

export async function recommendationRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  app.post("/:routePlanId", generateRecommendationController);

  app.get("/:routePlanId", getRecommendationController);
}
