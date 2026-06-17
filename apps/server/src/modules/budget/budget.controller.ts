import { FastifyReply, FastifyRequest } from "fastify";

import { estimateBudget, getBudgetByRoute } from "./budget.service.js";

import { EstimateBudgetInput } from "./budget.types.js";

type EstimateBudgetRequest = FastifyRequest<{
  Body: EstimateBudgetInput;
}>;

export const createBudgetEstimate = async (
  request: EstimateBudgetRequest,
  reply: FastifyReply,
) => {
  const result = await estimateBudget(request.body);

  return reply.status(201).send({
    success: true,
    message: "Budget estimated successfully",
    data: result,
  });
};

export const getBudgetEstimate = async (
  request: FastifyRequest<{
    Params: {
      routePlanId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  const result = await getBudgetByRoute(
    request.params.routePlanId,
    request.user.id,
  );

  return reply.send({
    success: true,
    data: result,
  });
};
