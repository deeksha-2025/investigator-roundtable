import {
  BudgetCategory,
  CityTier,
  TravelerType,
  VehicleType,
} from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { roundDistance, roundMoney } from "./budget.utils.js";

import {
  BUDGET_THRESHOLDS,
  FLAT_FARE_PER_KM,
  FOOD_RATE_PER_PERSON_DAY,
  FUEL_PRICE_BY_TIER,
  HOTEL_RATE,
  MISC_PERCENT,
  roomsNeeded,
  VEHICLE_MILEAGE_KML,
} from "./budget.constants.js";

import { EstimateBudgetInput } from "./budget.types.js";

const calculateFuelCost = (
  distanceKm: number,
  vehicleType: VehicleType,
  destinationTier: CityTier,
  groupSize: number,
) => {
  if (vehicleType === "TRAIN" || vehicleType === "FLIGHT") {
    return distanceKm * FLAT_FARE_PER_KM[vehicleType] * groupSize;
  }

  const mileage = VEHICLE_MILEAGE_KML[vehicleType];

  const fuelPrice = FUEL_PRICE_BY_TIER[destinationTier];

  return (distanceKm / mileage) * fuelPrice;
};

const calculateHotelCost = (
  hotelStarRating: number,
  destinationTier: CityTier,
  durationDays: number,
  groupSize: number,
) => {
  const roomCost = HOTEL_RATE[hotelStarRating][destinationTier];

  const totalRooms = roomsNeeded(groupSize);

  return roomCost * totalRooms * durationDays;
};

const calculateFoodCost = (
  travelerType: TravelerType,
  destinationTier: CityTier,
  groupSize: number,
  durationDays: number,
) => {
  const perPersonFoodRate =
    FOOD_RATE_PER_PERSON_DAY[travelerType][destinationTier];

  return perPersonFoodRate * groupSize * durationDays;
};

const calculateMiscCost = (subtotal: number, travelerType: TravelerType) => {
  return subtotal * MISC_PERCENT[travelerType];
};

const determineBudgetCategory = (perPersonCost: number): BudgetCategory => {
  if (perPersonCost < BUDGET_THRESHOLDS.LOW) {
    return "LOW";
  }

  if (perPersonCost < BUDGET_THRESHOLDS.MEDIUM) {
    return "MEDIUM";
  }

  if (perPersonCost < BUDGET_THRESHOLDS.HIGH) {
    return "HIGH";
  }

  return "ULTRA";
};

export const estimateBudget = async (payload: EstimateBudgetInput) => {
  const routePlan = await prisma.routePlan.findUnique({
    where: {
      id: payload.routePlanId,
    },
  });

  if (!routePlan) {
    throw new Error("Route plan not found");
  }

  if (!routePlan.distanceKm) {
    throw new Error("Route distance unavailable");
  }

  const distanceKm = routePlan.distanceKm;

  const fuelCost = calculateFuelCost(
    distanceKm,
    payload.vehicleType,
    payload.destinationTier,
    payload.groupSize,
  );

  const hotelCost = calculateHotelCost(
    payload.hotelStarRating,
    payload.destinationTier,
    payload.durationDays,
    payload.groupSize,
  );

  const foodCost = calculateFoodCost(
    payload.travelerType,
    payload.destinationTier,
    payload.groupSize,
    payload.durationDays,
  );

  const subtotal = fuelCost + hotelCost + foodCost;

  const miscCost = calculateMiscCost(subtotal, payload.travelerType);

  const totalCost = subtotal + miscCost;

  const perPersonCost = totalCost / payload.groupSize;

  const budgetCategory = determineBudgetCategory(perPersonCost);

  const budgetData = {
    travelerType: payload.travelerType,
    vehicleType: payload.vehicleType,
    groupSize: payload.groupSize,
    hotelStarRating: payload.hotelStarRating,
    destinationTier: payload.destinationTier,
    durationDays: payload.durationDays,

    distanceKm: roundDistance(distanceKm),

    fuelCost: roundMoney(fuelCost),
    hotelCost: roundMoney(hotelCost),
    foodCost: roundMoney(foodCost),
    miscCost: roundMoney(miscCost),

    totalCost: roundMoney(totalCost),
    perPersonCost: roundMoney(perPersonCost),

    budgetCategory,
  };

  const budgetEstimate = await prisma.budgetEstimate.upsert({
    where: {
      routePlanId: payload.routePlanId,
    },

    update: budgetData,

    create: {
      routePlanId: payload.routePlanId,
      ...budgetData,
    },
  });

  return budgetEstimate;
};

export const getBudgetByRoute = async (routePlanId: string, userId: string) => {
  const routePlan = await prisma.routePlan.findFirst({
    where: {
      id: routePlanId,
      investigation: {
        userId,
      },
    },
    include: {
      budgetEstimate: true,
    },
  });

  if (!routePlan) {
    throw new Error("Route plan not found");
  }

  if (!routePlan.budgetEstimate) {
    throw new Error("Budget estimate not found");
  }

  return routePlan.budgetEstimate;
};
