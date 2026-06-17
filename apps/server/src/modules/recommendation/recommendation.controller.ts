import { FastifyReply, FastifyRequest } from "fastify";

import { ZodError } from "zod";

import { recommendationParamsSchema } from "./recommendation.schema.js";

import {
  generateRecommendation,
  getRecommendation,
} from "./recommendation.service.js";

export const generateRecommendationController = async (
  request: FastifyRequest<{
    Params: { routePlanId: string };
  }>,
  reply: FastifyReply,
): Promise<void> => {
  try {
    const { routePlanId } = recommendationParamsSchema.parse(request.params);

    if (!request.user?.id) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await generateRecommendation(routePlanId, request.user.id);

    return reply.status(200).send({
      success: true,
      message: "Recommendations generated successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    throw error;
  }
};

export const getRecommendationController = async (
  request: FastifyRequest<{
    Params: { routePlanId: string };
  }>,
  reply: FastifyReply,
): Promise<void> => {
  try {
    const { routePlanId } = recommendationParamsSchema.parse(request.params);

    if (!request.user?.id) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await getRecommendation(routePlanId, request.user.id);

    return reply.send({
      success: true,
      data: result,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    throw error;
  }
};
