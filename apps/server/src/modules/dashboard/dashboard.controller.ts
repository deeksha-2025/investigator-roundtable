import { FastifyReply, FastifyRequest } from "fastify";

import { getDashboardSummary } from "./dashboard.service.js";

export const getDashboardSummaryController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const summary = await getDashboardSummary(request.user.id);

  return reply.send({
    success: true,
    data: summary,
  });
};
