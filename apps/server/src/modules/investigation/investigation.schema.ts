import { z } from "zod";

export const createInvestigationSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
});

export const updateInvestigationSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "ARCHIVED", "COMPLETED"]).optional(),
});
