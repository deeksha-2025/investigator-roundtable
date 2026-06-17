import { FastifyReply, FastifyRequest } from "fastify";

import { ZodSchema } from "zod";

export const validate =
  (schema: ZodSchema) =>
  async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      request.body = schema.parse(request.body);
    } catch (error: any) {
      return reply.status(400).send({
        success: false,
        message: "Validation failed",
        errors: error.errors,
      });
    }
  };
