import { VehicleType, CityTier, TravelerType } from "@prisma/client";
export const VEHICLE_MILEAGE_KML: Record<VehicleType, number> = {
  TWO_WHEELER: 45,
  HATCHBACK: 18,
  SEDAN: 15,
  SUV: 12,
  LUXURY: 9,
  BUS: 5,
  TRAIN: 0,
  FLIGHT: 0,
};

export const FUEL_PRICE_BY_TIER: Record<CityTier, number> = {
  TIER_1: 106,
  TIER_2: 102,
  TIER_3: 98,
};

export const FLAT_FARE_PER_KM: Record<string, number> = {
  TRAIN: 1.2,
  FLIGHT: 6.5,
};

export const HOTEL_RATE: Record<number, Record<string, number>> = {
  1: {
    TIER_1: 600,
    TIER_2: 450,
    TIER_3: 300,
  },

  2: {
    TIER_1: 1200,
    TIER_2: 900,
    TIER_3: 600,
  },

  3: {
    TIER_1: 2500,
    TIER_2: 1800,
    TIER_3: 1200,
  },

  4: {
    TIER_1: 5000,
    TIER_2: 3500,
    TIER_3: 2200,
  },

  5: {
    TIER_1: 12000,
    TIER_2: 8000,
    TIER_3: 5000,
  },
};

export const FOOD_RATE_PER_PERSON_DAY: Record<
  TravelerType,
  Record<CityTier, number>
> = {
  BUDGET: {
    TIER_1: 400,
    TIER_2: 300,
    TIER_3: 200,
  },

  MID_RANGE: {
    TIER_1: 900,
    TIER_2: 700,
    TIER_3: 500,
  },

  LUXURY: {
    TIER_1: 2500,
    TIER_2: 1800,
    TIER_3: 1200,
  },
};

export const MISC_PERCENT: Record<TravelerType, number> = {
  BUDGET: 0.08,
  MID_RANGE: 0.12,
  LUXURY: 0.18,
};

export const BUDGET_THRESHOLDS = {
  LOW: 5000,
  MEDIUM: 15000,
  HIGH: 40000,
};

export const roomsNeeded = (groupSize: number) => Math.ceil(groupSize / 2);
