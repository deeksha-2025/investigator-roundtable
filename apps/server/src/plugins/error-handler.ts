import { FastifyInstance } from "fastify";
import { ZodError } from "zod";

import { AppError } from "../utils/app-error.js";

export async function errorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, _request, reply) => {
    // Custom App Errors
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        message: error.message,
      });
    }

    // Zod Validation Errors
    if (error instanceof ZodError) {
      return reply.status(400).send({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    // Unknown Errors
    app.log.error(error);

    return reply.status(500).send({
      success: false,
      message: "Internal server error",
    });
  });
}
