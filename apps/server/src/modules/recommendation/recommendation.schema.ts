import { z } from "zod";

export const recommendationParamsSchema = z.object({
  routePlanId: z.string().cuid(),
});
