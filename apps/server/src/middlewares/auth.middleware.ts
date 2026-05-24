import { FastifyReply, FastifyRequest } from "fastify";

import { verifyToken } from "../utils/jwt.js";

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return reply.status(401).send({
        error: "Unauthorized",
      });
    }

    if (!authHeader.startsWith("Bearer ")) {
      return reply.status(401).send({
        error: "Invalid authorization format",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return reply.status(401).send({
        error: "Token not provided",
      });
    }

    const decoded = verifyToken(token);

    request.user = decoded;
  } catch (error) {
    return reply.status(401).send({
      error: "Invalid token",
    });
  }
}
