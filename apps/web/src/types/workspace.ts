export type RoutePlan = {
  id: string;
  origin: string;
  destination: string;
  originLat?: number | null;
  originLng?: number | null;
  destinationLat?: number | null;
  destinationLng?: number | null;
  distanceKm?: number | null;
  estimatedTime?: string | null;
  transportMode?: string | null;
};

export type WeatherSnapshot = {
  id: string;
  location: string;

  temperature?: number | null;
  feelsLike?: number | null;
  condition?: string | null;
  humidity?: number | null;
  windSpeed?: number | null;
  riskLevel?: string | null;

  createdAt?: string;
  updatedAt?: string;
};

export type BudgetEstimate = {
  id: string;

  fuelCost?: number | null;
  hotelCost?: number | null;
  foodCost?: number | null;
  miscCost?: number | null;

  totalCost: number;
  perPersonCost: number;
  budgetCategory: string;
  currency?: string | null;

  travelerType?: string | null;
  vehicleType?: string | null;
  destinationTier?: string | null;
  groupSize?: number | null;
  hotelStarRating?: number | null;
  durationDays?: number | null;
  distanceKm?: number | null;

  createdAt?: string;
  updatedAt?: string;
};

export type ItinerarySlot = {
  id?: string;
  slot: string;
  order?: number;
  placeName: string;
  placeAddress?: string | null;
  category?: string | null;
  duration?: number | null;
  notes?: string | null;
  lat?: number | null;
  lng?: number | null;
  createdAt?: string;
};

export type ItineraryDay = {
  id?: string;
  dayNumber: number;
  date?: string | null;
  title: string;
  summary?: string | null;
  morningNote?: string | null;
  afternoonNote?: string | null;
  eveningNote?: string | null;
  slots?: ItinerarySlot[];
  createdAt?: string;
};

export type Itinerary = {
  id: string;
  title: string;
  summary?: string | null;
  totalDays?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
  days: ItineraryDay[];
};

export type Recommendation = {
  id?: string;
  title: string;
  message: string;
  severity: string;
  createdAt?: string;
  updatedAt?: string;
};

export type WeatherForecast = {
  id: string;
  routePlanId: string;
  location: string;
  forecastDate: string;

  minTemp?: number | null;
  maxTemp?: number | null;
  avgTemp?: number | null;
  condition?: string | null;
  humidity?: number | null;
  windSpeed?: number | null;
  rainChance?: number | null;

  riskLevel?: string | null;
  recommendation?: string | null;

  createdAt?: string;
};

export type RouteOptimizationOption = {
  mode: string;
  distanceKm: number;
  estimatedTime: string;
  estimatedHours: number;
  comfortScore: number;
  costScore: number;
  speedScore: number;
  safetyScore: number;
  totalScore: number;
  recommendation: string;
};

export type RouteOptimization = {
  routePlanId: string;
  origin: string;
  destination: string;
  currentMode?: string | null;
  bestMode: string;
  reason: string;
  options: RouteOptimizationOption[];
};
