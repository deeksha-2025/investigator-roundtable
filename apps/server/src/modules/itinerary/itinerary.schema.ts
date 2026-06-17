import { z } from "zod";

const stopSchema = z.object({
  placeName: z.string().min(1),

  placeAddress: z.string().optional(),

  category: z.enum([
    "SIGHTSEEING",
    "FOOD",
    "ACCOMMODATION",
    "TRANSPORT",
    "ACTIVITY",
    "REST",
    "SHOPPING",
    "CUSTOM",
  ]),

  lat: z.number().optional(),

  lng: z.number().optional(),

  duration: z.number().int().positive().optional(),
});

export const generateItinerarySchema = z.object({
  destination: z.string().min(1),

  totalDays: z.number().int().min(1).max(30),

  travelerType: z.enum(["BUDGET", "MID_RANGE", "LUXURY"]).default("MID_RANGE"),

  startDate: z.string().datetime().optional(),

  stops: z.array(stopSchema).min(1),
});
