import {
  BudgetCategory,
  CityTier,
  TravelerType,
  VehicleType,
} from "@prisma/client";

export interface EstimateBudgetInput {
  routePlanId: string;

  travelerType: TravelerType;
  vehicleType: VehicleType;

  groupSize: number;
  hotelStarRating: number;

  destinationTier: CityTier;

  durationDays: number;
}

export interface BudgetBreakdown {
  fuelCost: number;
  hotelCost: number;
  foodCost: number;
  miscCost: number;
  totalCost: number;
  perPersonCost: number;
  budgetCategory: BudgetCategory;
}
