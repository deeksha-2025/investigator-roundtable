import { FastifyReply, FastifyRequest } from "fastify";

import { ZodError } from "zod";

import { createRouteSchema } from "./route.schema.js";
import { optimizeRoute } from "./route-optimizer.service.js";

import { createRoute, getRoutesByInvestigation } from "./route.service.js";

export const createRouteController = async (
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  try {
    const data = createRouteSchema.parse(request.body);

    if (!request.user?.id) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await createRoute(request.user.id, data);

    return reply.status(201).send({
      success: true,
      message: "Route created successfully",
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

export const getRoutesController = async (
  request: FastifyRequest<{
    Params: {
      investigationId: string;
    };
  }>,
  reply: FastifyReply,
): Promise<void> => {
  try {
    if (!request.user?.id) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const result = await getRoutesByInvestigation(
      request.params.investigationId,
      request.user.id,
    );

    return reply.send({
      success: true,
      data: result,
    });
  } catch (error) {
    throw error;
  }
};

export const optimizeRouteController = async (
  request: FastifyRequest<{
    Params: {
      routePlanId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  if (!request.user?.id) {
    return reply.status(401).send({
      success: false,
      message: "Unauthorized",
    });
  }

  const { routePlanId } = request.params;

  const result = await optimizeRoute(routePlanId, request.user.id);

  return reply.send({
    success: true,
    data: result,
  });
};
