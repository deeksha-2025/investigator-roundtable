import { api } from "@/lib/api";

export type DashboardSummary = {
  activeRoutes: number;
  weatherChecks: number;
  budgetPlans: number;
};

export const getDashboardSummary = async () => {
  const response = await api.get<{
    success: boolean;
    data: DashboardSummary;
  }>("/dashboard/summary");

  return response.data.data;
};
