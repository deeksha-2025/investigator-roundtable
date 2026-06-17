import { z } from "zod";

export const estimateBudgetSchema = z.object({
  routePlanId: z.string().cuid(),

  travelerType: z.enum(["BUDGET", "MID_RANGE", "LUXURY"]),

  vehicleType: z.enum([
    "TWO_WHEELER",
    "HATCHBACK",
    "SEDAN",
    "SUV",
    "LUXURY",
    "BUS",
    "TRAIN",
    "FLIGHT",
  ]),

  destinationTier: z.enum(["TIER_1", "TIER_2", "TIER_3"]),

  groupSize: z.number().min(1),

  hotelStarRating: z.number().min(1).max(5),

  durationDays: z.number().min(1),
});

export const getBudgetParamsSchema = z.object({
  routePlanId: z.string().cuid("Invalid route plan ID format"),
});

export type EstimateBudgetInput = z.infer<typeof estimateBudgetSchema>;

export type GetBudgetParams = z.infer<typeof getBudgetParamsSchema>;
