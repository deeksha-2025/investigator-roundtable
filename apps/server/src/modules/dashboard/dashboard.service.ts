import { prisma } from "../../lib/prisma.js";

export const getDashboardSummary = async (userId: string) => {
  const [activeRoutes, weatherChecks, budgetPlans] = await Promise.all([
    prisma.routePlan.count({
      where: {
        investigation: {
          userId,
        },
      },
    }),

    prisma.weatherSnapshot.count({
      where: {
        routePlan: {
          investigation: {
            userId,
          },
        },
      },
    }),

    prisma.routePlan.count({
      where: {
        investigation: {
          userId,
        },
        budgetEstimate: {
          isNot: null,
        },
      },
    }),
  ]);

  return {
    activeRoutes,
    weatherChecks,
    budgetPlans,
  };
};
