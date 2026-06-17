import { prisma } from "../../lib/prisma.js";

import { AppError } from "../../utils/app-error.js";

import { CreateRouteInput } from "./route.types.js";
import { getRouteIntelligence } from "../../services/route-intelligence.service.js";

export const createRoute = async (userId: string, data: CreateRouteInput) => {
  const investigation = await prisma.investigation.findFirst({
    where: {
      id: data.investigationId,
      userId,
    },
  });

  if (!investigation) {
    throw new AppError("Investigation not found", 404);
  }

  const transportMode = data.transportMode ?? "car";

  const routeIntelligence = await getRouteIntelligence(
    data.origin,
    data.destination,
    transportMode,
  );

  const route = await prisma.routePlan.create({
    data: {
      origin: data.origin,
      destination: data.destination,

      transportMode,

      originLat: routeIntelligence.origin.coordinates[1],

      originLng: routeIntelligence.origin.coordinates[0],

      destinationLat: routeIntelligence.destination.coordinates[1],

      destinationLng: routeIntelligence.destination.coordinates[0],

      distanceKm: routeIntelligence.distanceKm,

      estimatedTime: routeIntelligence.estimatedTime,

      investigationId: data.investigationId,
    },
  });

  return route;
};

export const getRoutesByInvestigation = async (
  investigationId: string,
  userId: string,
) => {
  const investigation = await prisma.investigation.findFirst({
    where: {
      id: investigationId,
      userId,
    },
  });

  if (!investigation) {
    throw new AppError("Investigation not found", 404);
  }

  return prisma.routePlan.findMany({
    where: {
      investigationId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};
