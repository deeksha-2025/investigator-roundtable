import { z } from "zod";

export const createWeatherSchema = z.object({
  routePlanId: z.string(),
  location: z.string(),
  lat: z.number(),
  lng: z.number(),
});

export const createForecastSchema = z.object({
  routePlanId: z.string(),
  location: z.string(),
  lat: z.number(),
  lng: z.number(),
});
