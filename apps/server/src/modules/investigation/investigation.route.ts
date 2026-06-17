import { FastifyInstance } from "fastify";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import {
  createInvestigationController,
  deleteInvestigationController,
  getInvestigationController,
  getInvestigationsController,
  updateInvestigationController,
} from "./investigation.controller.js";

export async function investigationRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  app.post("/", createInvestigationController);

  app.get("/", getInvestigationsController);

  app.get("/:id", getInvestigationController);

  app.patch("/:id", updateInvestigationController);

  app.delete("/:id", deleteInvestigationController);
}
