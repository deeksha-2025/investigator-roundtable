import { FastifyReply, FastifyRequest } from "fastify";

import { prisma } from "../../lib/prisma.js";

import {
  getWeatherData,
  analyzeWeatherRisk,
  getForecastData,
} from "./weather.service.js";

import { CreateWeatherBody, CreateForecastBody } from "./weather.types.js";

export const createWeatherSnapshot = async (
  request: FastifyRequest<{
    Body: CreateWeatherBody;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { routePlanId, location, lat, lng } = request.body;

    const routePlan = await prisma.routePlan.findUnique({
      where: {
        id: routePlanId,
      },
      include: {
        investigation: true,
      },
    });

    if (!routePlan) {
      return reply.status(404).send({
        success: false,
        message: "Route plan not found",
      });
    }

    if (routePlan.investigation.userId !== request.user.id) {
      return reply.status(403).send({
        success: false,
        message: "Unauthorized to create weather snapshot for this route",
      });
    }

    const weather = await getWeatherData(lat, lng);

    const riskLevel = analyzeWeatherRisk(weather.condition, weather.windSpeed);

    // delete old weather snapshots for this route
    // so recommendations use only latest weather
    await prisma.weatherSnapshot.deleteMany({
      where: {
        routePlanId,
      },
    });

    const snapshot = await prisma.weatherSnapshot.create({
      data: {
        location,
        temperature: weather.temperature,
        feelsLike: weather.feelsLike,
        humidity: weather.humidity,
        condition: weather.condition,
        windSpeed: weather.windSpeed,
        riskLevel,
        routePlan: {
          connect: {
            id: routePlanId,
          },
        },
      },
    });

    return reply.status(201).send({
      success: true,
      message: "Weather snapshot created",
      data: snapshot,
    });
  } catch (error) {
    if (error instanceof Error) {
      return reply.status(500).send({
        success: false,
        message: error.message,
      });
    }

    throw error;
  }
};

export const getWeatherByRoute = async (
  request: FastifyRequest<{
    Params: {
      routePlanId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  try {
    const userId = request.user?.id;

    if (!userId) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const { routePlanId } = request.params;

    const routePlan = await prisma.routePlan.findUnique({
      where: {
        id: routePlanId,
      },
      include: {
        investigation: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!routePlan) {
      return reply.status(404).send({
        success: false,
        message: "Route plan not found",
      });
    }

    if (routePlan.investigation.userId !== userId) {
      return reply.status(403).send({
        success: false,
        message: "You are not authorized to access this route",
      });
    }

    const snapshot = await prisma.weatherSnapshot.findFirst({
      where: {
        routePlanId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!snapshot) {
      return reply.status(404).send({
        success: false,
        message: "No weather snapshot found",
      });
    }

    return reply.send({
      success: true,
      data: snapshot,
    });
  } catch (error) {
    request.log.error({ error }, "Failed to fetch weather snapshot");

    return reply.status(500).send({
      success: false,
      message: "Failed to fetch weather snapshot",
    });
  }
};

export const createWeatherForecast = async (
  request: FastifyRequest<{
    Body: CreateForecastBody;
  }>,
  reply: FastifyReply,
) => {
  try {
    const { routePlanId, location, lat, lng } = request.body;

    const routePlan = await prisma.routePlan.findUnique({
      where: {
        id: routePlanId,
      },
      include: {
        investigation: true,
      },
    });

    if (!routePlan) {
      return reply.status(404).send({
        success: false,
        message: "Route plan not found",
      });
    }

    if (routePlan.investigation.userId !== request.user.id) {
      return reply.status(403).send({
        success: false,
        message: "Unauthorized to create forecast for this route",
      });
    }

    const forecastDays = await getForecastData(lat, lng);

    await prisma.$transaction(async (tx) => {
      await tx.weatherForecast.deleteMany({
        where: {
          routePlanId,
        },
      });

      await tx.weatherForecast.createMany({
        data: forecastDays.map((day) => ({
          routePlanId,
          location,
          forecastDate: day.date,
          minTemp: day.minTemp,
          maxTemp: day.maxTemp,
          avgTemp: day.avgTemp,
          condition: day.condition,
          humidity: day.humidity,
          windSpeed: day.windSpeed,
          rainChance: day.rainChance,
          riskLevel: day.riskLevel,
          recommendation: day.recommendation,
        })),
      });
    });

    const savedForecast = await prisma.weatherForecast.findMany({
      where: {
        routePlanId,
      },
      orderBy: {
        forecastDate: "asc",
      },
    });

    return reply.status(201).send({
      success: true,
      message: "Weather forecast generated",
      data: savedForecast,
    });
  } catch (error) {
    if (error instanceof Error) {
      return reply.status(500).send({
        success: false,
        message: error.message,
      });
    }

    throw error;
  }
};

export const getForecastByRoute = async (
  request: FastifyRequest<{
    Params: {
      routePlanId: string;
    };
  }>,
  reply: FastifyReply,
) => {
  try {
    const userId = request.user?.id;

    if (!userId) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const { routePlanId } = request.params;

    const routePlan = await prisma.routePlan.findUnique({
      where: {
        id: routePlanId,
      },
      include: {
        investigation: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!routePlan) {
      return reply.status(404).send({
        success: false,
        message: "Route plan not found",
      });
    }

    if (routePlan.investigation.userId !== userId) {
      return reply.status(403).send({
        success: false,
        message: "You are not authorized to access this route",
      });
    }

    const forecast = await prisma.weatherForecast.findMany({
      where: {
        routePlanId,
      },
      orderBy: {
        forecastDate: "asc",
      },
    });

    if (forecast.length === 0) {
      return reply.status(404).send({
        success: false,
        message: "No weather forecast found for this route",
      });
    }

    return reply.send({
      success: true,
      data: forecast,
    });
  } catch (error) {
    request.log.error(error, "Failed to fetch weather forecast");

    return reply.status(500).send({
      success: false,
      message: "Failed to fetch weather forecast",
    });
  }
};
