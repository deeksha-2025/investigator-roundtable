import Fastify from "fastify";
import cors from "@fastify/cors";

import { authRoutes } from "./modules/auth/auth.route.js";
import { userRoutes } from "./modules/user/user.route.js";
import { errorHandler } from "./plugins/error-handler.js";

export const app = Fastify({
  logger: true,
});

app.register(cors);

app.register(authRoutes, {
  prefix: "/api/auth",
});

app.register(userRoutes, {
  prefix: "/api/users",
});

await app.register(errorHandler);

app.get("/", async () => {
  return {
    message: "Server running",
  };
});
