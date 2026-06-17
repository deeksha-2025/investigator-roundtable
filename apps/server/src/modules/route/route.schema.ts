import { z } from "zod";

export const createRouteSchema = z.object({
  origin: z.string().min(2),
  destination: z.string().min(2),

  transportMode: z.string().optional(),

  investigationId: z.string(),
});
