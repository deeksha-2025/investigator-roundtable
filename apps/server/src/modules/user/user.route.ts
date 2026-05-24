import { FastifyInstance } from "fastify";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

export async function userRoutes(app: FastifyInstance) {
  app.get(
    "/profile",
    {
      preHandler: [authMiddleware],
    },
    async (request) => {
      return {
        user: request.user,
      };
    },
  );
}
