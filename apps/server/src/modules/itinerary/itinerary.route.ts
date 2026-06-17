import { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma.js";

import {
  deleteItinerary,
  generateItinerary,
  getItinerary,
} from "./itinerary.service.js";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import { generateItinerarySchema } from "./itinerary.schema.js";

async function verifyRoutePlanOwner(routePlanId: string, userId: string) {
  const routePlan = await prisma.routePlan.findUnique({
    where: { id: routePlanId },
    include: {
      investigation: true,
    },
  });

  if (!routePlan || routePlan.investigation.userId !== userId) {
    return null;
  }

  return routePlan;
}

export async function itineraryRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  app.post<{
    Params: {
      routePlanId: string;
    };
  }>("/:routePlanId", async (request, reply) => {
    const routePlan = await verifyRoutePlanOwner(
      request.params.routePlanId,
      request.user.id,
    );

    if (!routePlan) {
      return reply.status(403).send({
        success: false,
        message: "Access denied",
      });
    }

    const parsed = generateItinerarySchema.parse(request.body);

    const itinerary = await generateItinerary({
      routePlanId: request.params.routePlanId,
      ...parsed,
      startDate: parsed.startDate ? new Date(parsed.startDate) : undefined,
    });

    return reply.status(200).send({
      success: true,
      message: "Itinerary generated successfully",
      data: itinerary,
    });
  });

  app.get<{
    Params: {
      routePlanId: string;
    };
  }>("/:routePlanId", async (request, reply) => {
    const routePlan = await verifyRoutePlanOwner(
      request.params.routePlanId,
      request.user.id,
    );

    if (!routePlan) {
      return reply.status(403).send({
        success: false,
        message: "Access denied",
      });
    }

    const itinerary = await getItinerary(request.params.routePlanId);

    if (!itinerary) {
      return reply.status(404).send({
        success: false,
        message: "No itinerary found for this route plan",
      });
    }

    return reply.send({
      success: true,
      data: itinerary,
    });
  });

  app.delete<{
    Params: {
      routePlanId: string;
    };
  }>("/:routePlanId", async (request, reply) => {
    const routePlan = await verifyRoutePlanOwner(
      request.params.routePlanId,
      request.user.id,
    );

    if (!routePlan) {
      return reply.status(403).send({
        success: false,
        message: "Access denied",
      });
    }
    try {
      await deleteItinerary(request.params.routePlanId);
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        (err as { code?: string }).code === "P2025"
      ) {
        return reply.status(404).send({
          success: false,
          message: "Itinerary not found",
        });
      }

      throw err;
    }

    return reply.send({
      success: true,
      message: "Itinerary deleted successfully",
    });
  });
}
