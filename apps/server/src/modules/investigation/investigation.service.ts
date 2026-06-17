import { prisma } from "../../lib/prisma.js";

import { AppError } from "../../utils/app-error.js";

import {
  CreateInvestigationInput,
  UpdateInvestigationInput,
} from "./investigation.types.js";

export const createInvestigation = async (
  userId: string,
  data: CreateInvestigationInput,
) => {
  const investigation = await prisma.investigation.create({
    data: {
      title: data.title,
      description: data.description,
      userId,
    },
  });

  return investigation;
};

export const getInvestigations = async (
  userId: string,
  page = 1,
  limit = 20,
) => {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(Math.max(1, limit), 100);

  const [investigations, total] = await Promise.all([
    prisma.investigation.findMany({
      where: {
        userId,
      },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        routePlans: {
          take: 10,
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            origin: true,
            destination: true,
            transportMode: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            routePlans: true,
          },
        },
      },
    }),

    prisma.investigation.count({
      where: {
        userId,
      },
    }),
  ]);

  return {
    investigations,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

export const getInvestigationById = async (id: string, userId: string) => {
  const investigation = await prisma.investigation.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!investigation) {
    throw new AppError("Investigation not found", 404);
  }

  return investigation;
};

export const updateInvestigation = async (
  id: string,
  userId: string,
  data: UpdateInvestigationInput,
) => {
  await getInvestigationById(id, userId);

  return prisma.investigation.update({
    where: {
      id,
    },
    data,
  });
};

export const deleteInvestigation = async (id: string, userId: string) => {
  await getInvestigationById(id, userId);

  await prisma.investigation.delete({
    where: {
      id,
    },
  });

  return {
    success: true,
    message: "Workspace deleted successfully",
  };
};
