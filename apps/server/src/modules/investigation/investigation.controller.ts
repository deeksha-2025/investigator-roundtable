import { FastifyReply, FastifyRequest } from "fastify";

import {
  createInvestigationSchema,
  updateInvestigationSchema,
} from "./investigation.schema.js";

import {
  createInvestigation,
  deleteInvestigation,
  getInvestigationById,
  getInvestigations,
  updateInvestigation,
} from "./investigation.service.js";

export const createInvestigationController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const data = createInvestigationSchema.parse(request.body);

  const result = await createInvestigation(request.user.id, data);

  return reply.status(201).send({
    success: true,
    message: "Investigation created successfully",
    data: result,
  });
};

export const getInvestigationsController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const result = await getInvestigations(request.user.id);

  return reply.send({
    success: true,
    data: result,
  });
};

export const getInvestigationController = async (
  request: FastifyRequest<{
    Params: { id: string };
  }>,
  reply: FastifyReply,
) => {
  const result = await getInvestigationById(request.params.id, request.user.id);

  return reply.send({
    success: true,
    data: result,
  });
};

export const updateInvestigationController = async (
  request: FastifyRequest<{
    Params: { id: string };
  }>,
  reply: FastifyReply,
) => {
  const data = updateInvestigationSchema.parse(request.body);

  const result = await updateInvestigation(
    request.params.id,
    request.user.id,
    data,
  );

  return reply.send({
    success: true,
    message: "Investigation updated successfully",
    data: result,
  });
};

export const deleteInvestigationController = async (
  request: FastifyRequest<{
    Params: { id: string };
  }>,
  reply: FastifyReply,
) => {
  const result = await deleteInvestigation(request.params.id, request.user.id);

  return reply.send(result);
};
