import { FastifyReply, FastifyRequest } from "fastify";

import { loginSchema, registerSchema } from "./auth.schema.js";

import { loginUser, registerUser } from "./auth.service.js";

export const registerController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const data = registerSchema.parse(request.body);

  const result = await registerUser(data);

  return reply.status(201).send({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

export const loginController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const data = loginSchema.parse(request.body);

  const result = await loginUser(data);

  return reply.status(200).send({
    success: true,
    message: "Login successful",
    data: result,
  });
};
