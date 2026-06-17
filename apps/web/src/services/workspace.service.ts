import { api } from "@/lib/api";

import type {
  BudgetEstimate,
  Itinerary,
  Recommendation,
  RoutePlan,
  WeatherSnapshot,
} from "@/types/workspace";

import type { WeatherForecast } from "@/types/workspace";
import type { RouteOptimization } from "@/types/workspace";

export type Workspace = {
  id: string;
  title: string;
  description?: string | null;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
};

export const getWorkspace = async (
  investigationId: string,
): Promise<Workspace> => {
  const response = await api.get<{
    success: boolean;
    data: Workspace;
  }>(`/investigations/${investigationId}`);

  return response.data.data;
};

export const getRoutesByWorkspace = async (
  investigationId: string,
): Promise<RoutePlan[]> => {
  const response = await api.get<{
    success: boolean;
    data: RoutePlan[];
  }>(`/routes/investigation/${investigationId}`);

  return response.data.data;
};

export const getItineraryByRoute = async (
  routePlanId: string,
): Promise<Itinerary> => {
  const response = await api.get<{
    success: boolean;
    data: Itinerary;
  }>(`/itinerary/${routePlanId}`);

  return response.data.data;
};

export const getRecommendationsByRoute = async (
  routePlanId: string,
): Promise<Recommendation[]> => {
  const response = await api.get<{
    success: boolean;
    data: {
      total: number;
      warnings: number;
      items: Recommendation[];
    };
  }>(`/recommendations/${routePlanId}`);

  return response.data.data.items;
};

export const getWeatherByRoute = async (
  routePlanId: string,
): Promise<WeatherSnapshot> => {
  const response = await api.get<{
    success: boolean;
    data: WeatherSnapshot;
  }>(`/weather/route/${routePlanId}`);

  return response.data.data;
};

export const getBudgetByRoute = async (
  routePlanId: string,
): Promise<BudgetEstimate> => {
  const response = await api.get<{
    success: boolean;
    data: BudgetEstimate;
  }>(`/budget/${routePlanId}`);

  return response.data.data;
};

export const generateWeatherForecast = async (payload: {
  routePlanId: string;
  location: string;
  lat: number;
  lng: number;
}): Promise<WeatherForecast[]> => {
  const response = await api.post<{
    success: boolean;
    message: string;
    data: WeatherForecast[];
  }>("/weather/forecast", payload);

  return response.data.data;
};

export const getWeatherForecastByRoute = async (
  routePlanId: string,
): Promise<WeatherForecast[]> => {
  const response = await api.get<{
    success: boolean;
    data: WeatherForecast[];
  }>(`/weather/forecast/${routePlanId}`);

  return response.data.data;
};

export const getRouteOptimization = async (
  routePlanId: string,
): Promise<RouteOptimization> => {
  const response = await api.get<{
    success: boolean;
    data: RouteOptimization;
  }>(`/routes/optimize/${routePlanId}`);

  return response.data.data;
};
