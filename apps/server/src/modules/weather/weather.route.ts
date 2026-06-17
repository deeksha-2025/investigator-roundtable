import { FastifyInstance } from "fastify";

import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";

import { createWeatherSchema, createForecastSchema } from "./weather.schema.js";

import {
  createWeatherSnapshot,
  createWeatherForecast,
  getWeatherByRoute,
  getForecastByRoute,
} from "./weather.controller.js";

import { CreateWeatherBody, CreateForecastBody } from "./weather.types.js";

export async function weatherRoutes(app: FastifyInstance) {
  app.post<{
    Body: CreateWeatherBody;
  }>(
    "/snapshot",
    {
      preHandler: [authMiddleware, validate(createWeatherSchema)],
    },
    createWeatherSnapshot,
  );

  app.get<{
    Params: {
      routePlanId: string;
    };
  }>(
    "/route/:routePlanId",
    {
      preHandler: [authMiddleware],
    },
    getWeatherByRoute,
  );

  app.post<{
    Body: CreateForecastBody;
  }>(
    "/forecast",
    {
      preHandler: [authMiddleware, validate(createForecastSchema)],
    },
    createWeatherForecast,
  );

  app.get<{
    Params: {
      routePlanId: string;
    };
  }>(
    "/forecast/:routePlanId",
    {
      preHandler: [authMiddleware],
    },
    getForecastByRoute,
  );
}
