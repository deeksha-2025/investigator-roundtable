import Fastify from "fastify";
import cors from "@fastify/cors";

import { authRoutes } from "./modules/auth/auth.route.js";
import { userRoutes } from "./modules/user/user.route.js";
import { errorHandler } from "./plugins/error-handler.js";
import { investigationRoutes } from "./modules/investigation/investigation.route.js";
import { routeRoutes } from "./modules/route/route.route.js";
import { weatherRoutes } from "./modules/weather/weather.route.js";
import { budgetRoutes } from "./modules/budget/budget.route.js";
import { itineraryRoutes } from "./modules/itinerary/itinerary.route.js";
import { recommendationRoutes } from "./modules/recommendation/recommendation.routes.js";
import { dashboardRoutes } from "./modules/dashboard/dashboard.route.js";

export const app = Fastify({
  logger: true,
});

app.register(cors, {
  origin: "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
});

app.register(authRoutes, {
  prefix: "/api/auth",
});

app.register(userRoutes, {
  prefix: "/api/users",
});

app.register(investigationRoutes, {
  prefix: "/api/investigations",
});

app.register(routeRoutes, {
  prefix: "/api/routes",
});

app.register(budgetRoutes, {
  prefix: "/api/budget",
});

app.register(weatherRoutes, {
  prefix: "/api/weather",
});

app.register(itineraryRoutes, {
  prefix: "/api/itinerary",
});

app.register(dashboardRoutes, {
  prefix: "/api/dashboard",
});

app.register(recommendationRoutes, {
  prefix: "/api/recommendations",
});

await app.register(errorHandler);

app.get("/", async () => {
  return {
    message: "Server running",
  };
});
