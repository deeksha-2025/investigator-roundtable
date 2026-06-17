import { FastifyInstance } from "fastify";

import {
  createBudgetEstimate,
  getBudgetEstimate,
} from "./budget.controller.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import {
  estimateBudgetSchema,
  getBudgetParamsSchema,
} from "./budget.schema.js";

import type { EstimateBudgetInput } from "./budget.types.js";

export async function budgetRoutes(app: FastifyInstance) {
  app.post<{
    Body: EstimateBudgetInput;
  }>(
    "/estimate",
    {
      preHandler: [authMiddleware, validate(estimateBudgetSchema)],
    },
    createBudgetEstimate,
  );

  app.get<{
    Params: {
      routePlanId: string;
    };
  }>(
    "/:routePlanId",
    {
      preHandler: [
        authMiddleware,
        async (request, reply) => {
          const result = getBudgetParamsSchema.safeParse(request.params);

          if (!result.success) {
            return reply.status(400).send({
              success: false,
              message: "Validation failed",
              errors: result.error.issues,
            });
          }
        },
      ],
    },
    getBudgetEstimate,
  );
}
