import { SlotType, StopCategory } from "@prisma/client";

export const MAX_STOPS_PER_SLOT = 2;

export const MAX_STOPS_PER_DAY = 4;

export const DEFAULT_DURATION: Record<StopCategory, number> = {
  SIGHTSEEING: 120,
  FOOD: 60,
  ACCOMMODATION: 45,
  TRANSPORT: 90,
  ACTIVITY: 120,
  REST: 60,
  SHOPPING: 90,
  CUSTOM: 60,
};

export const PREFERRED_SLOT: Record<StopCategory, SlotType[]> = {
  TRANSPORT: ["MORNING", "AFTERNOON"],

  ACCOMMODATION: ["EVENING"],

  SIGHTSEEING: ["MORNING", "AFTERNOON"],

  ACTIVITY: ["MORNING", "AFTERNOON"],

  FOOD: ["AFTERNOON", "EVENING"],

  SHOPPING: ["AFTERNOON", "EVENING"],

  REST: ["EVENING", "AFTERNOON"],

  CUSTOM: ["MORNING", "AFTERNOON", "EVENING"],
};

export const CATEGORY_PRIORITY: Record<StopCategory, number> = {
  TRANSPORT: 0,
  ACCOMMODATION: 1,
  SIGHTSEEING: 2,
  ACTIVITY: 3,
  FOOD: 4,
  SHOPPING: 5,
  REST: 6,
  CUSTOM: 7,
};
