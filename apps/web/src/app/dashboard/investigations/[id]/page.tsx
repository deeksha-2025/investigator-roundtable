"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import Link from "next/link";

import { WeatherCard } from "@/components/workspace/WeatherCard";
import { BudgetCard } from "@/components/workspace/BudgetCard";
import { RouteCard } from "@/components/workspace/RouteCard";
import { TimelineUI } from "@/components/workspace/TimelineUI";
import { RecommendationCard } from "@/components/workspace/RecommendationsPanel";
import { CreateRouteForm } from "@/components/workspace/CreateRouteForm";
import { WorkspaceActions } from "@/components/workspace/WorkspaceActions";
import { RouteMap } from "@/components/workspace/RouteMap";
import { ForecastAnalysisCard } from "@/components/workspace/ForecastAnalysisCard";
import { getWeatherForecastByRoute } from "@/services/workspace.service";
import type { WeatherForecast } from "@/types/workspace";
import { RouteOptimizationCard } from "@/components/workspace/RouteOptimizationCard";
import { getRouteOptimization } from "@/services/workspace.service";
import type { RouteOptimization } from "@/types/workspace";

import {
  getBudgetByRoute,
  getItineraryByRoute,
  getRecommendationsByRoute,
  getRoutesByWorkspace,
  getWeatherByRoute,
  getWorkspace,
  type Workspace,
} from "@/services/workspace.service";

import type {
  BudgetEstimate,
  Itinerary,
  Recommendation,
  RoutePlan,
  WeatherSnapshot,
} from "@/types/workspace";

export default function InvestigationWorkspacePage() {
  const params = useParams();
  const id = params.id as string;

  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  const [routes, setRoutes] = useState<RoutePlan[]>([]);
  const [route, setRoute] = useState<RoutePlan | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState("");

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [budget, setBudget] = useState<BudgetEstimate | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);

  const [loading, setLoading] = useState(true);
  const [routeDataLoading, setRouteDataLoading] = useState(false);
  const [error, setError] = useState("");
  const [forecast, setForecast] = useState<WeatherForecast[]>([]);
  const [routeOptimization, setRouteOptimization] =
    useState<RouteOptimization | null>(null);

  const loadRouteData = useCallback(async (selectedRoute: RoutePlan) => {
    try {
      setRouteDataLoading(true);

      setWeather(null);
      setForecast([]);
      setBudget(null);
      setItinerary(null);
      setRecommendations([]);
      setRouteOptimization(null);

      const [
        weatherResult,
        forecastResult,
        budgetResult,
        itineraryResult,
        recommendationResult,
        optimizationResult,
      ] = await Promise.allSettled([
        getWeatherByRoute(selectedRoute.id),
        getWeatherForecastByRoute(selectedRoute.id),
        getBudgetByRoute(selectedRoute.id),
        getItineraryByRoute(selectedRoute.id),
        getRecommendationsByRoute(selectedRoute.id),
        getRouteOptimization(selectedRoute.id),
      ]);

      if (weatherResult.status === "fulfilled") {
        setWeather(weatherResult.value);
      }

      if (forecastResult.status === "fulfilled") {
        setForecast(forecastResult.value);
      } else {
        setForecast([]);
      }
      if (budgetResult.status === "fulfilled") {
        setBudget(budgetResult.value);
      }

      if (itineraryResult.status === "fulfilled") {
        setItinerary(itineraryResult.value);
      }

      if (recommendationResult.status === "fulfilled") {
        setRecommendations(recommendationResult.value);
      }

      if (optimizationResult.status === "fulfilled") {
        setRouteOptimization(optimizationResult.value);
      } else {
        setRouteOptimization(null);
      }
    } finally {
      setRouteDataLoading(false);
    }
  }, []);

  const loadWorkspace = useCallback(
    async (preferredRouteId?: string) => {
      try {
        setLoading(true);
        setError("");

        const workspaceData = await getWorkspace(id);
        setWorkspace(workspaceData);

        const routeData = await getRoutesByWorkspace(id);
        setRoutes(routeData);

        const savedRouteId =
          typeof window !== "undefined"
            ? localStorage.getItem(`selected-route-${id}`)
            : null;

        const routeToSelect =
          routeData.find((item) => item.id === preferredRouteId) ||
          routeData.find((item) => item.id === savedRouteId) ||
          routeData.find((item) => item.id === selectedRouteId) ||
          routeData[0] ||
          null;

        setRoute(routeToSelect);
        setSelectedRouteId(routeToSelect?.id || "");

        if (routeToSelect && typeof window !== "undefined") {
          localStorage.setItem(`selected-route-${id}`, routeToSelect.id);
        }

        if (routeToSelect) {
          await loadRouteData(routeToSelect);
        } else {
          setWeather(null);
          setForecast([]);
          setBudget(null);
          setItinerary(null);
          setRecommendations([]);
          setRouteOptimization(null);
        }
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Failed to load workspace";

        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [id, loadRouteData],
  );

  async function handleSelectRoute(routeId: string) {
    const selectedRoute = routes.find((item) => item.id === routeId) || null;

    setRoute(selectedRoute);
    setSelectedRouteId(routeId);

    if (typeof window !== "undefined") {
      localStorage.setItem(`selected-route-${id}`, routeId);
    }

    if (selectedRoute) {
      await loadRouteData(selectedRoute);
    }
  }

  async function handleRouteCreated(createdRouteId?: string) {
    if (createdRouteId && typeof window !== "undefined") {
      localStorage.setItem(`selected-route-${id}`, createdRouteId);
    }

    await loadWorkspace(createdRouteId);
  }

  useEffect(() => {
    if (id) {
      void loadWorkspace();
    }
  }, [id, loadWorkspace]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12">
          <div className="mb-8 h-5 w-40 animate-pulse rounded bg-slate-800" />

          <section className="mb-6 rounded-3xl border border-slate-800 bg-slate-950/70 p-8">
            <div className="mb-5 h-4 w-36 animate-pulse rounded bg-slate-800" />
            <div className="mb-5 h-12 w-80 animate-pulse rounded bg-slate-800" />
            <div className="h-5 w-[520px] max-w-full animate-pulse rounded bg-slate-800" />
            <div className="mt-8 h-5 w-72 animate-pulse rounded bg-slate-800" />
          </section>

          <section className="mb-8 rounded-3xl border border-slate-800 bg-slate-950 p-6">
            <div className="mb-4 h-7 w-56 animate-pulse rounded bg-slate-800" />
            <div className="mb-5 h-4 w-96 max-w-full animate-pulse rounded bg-slate-800" />
            <div className="h-14 w-full animate-pulse rounded-xl bg-slate-800" />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-64 animate-pulse rounded-3xl border border-slate-800 bg-slate-950"
              />
            ))}
          </section>
        </div>
      </main>
    );
  }

  if (error || !workspace) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error || "Workspace not found"}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <section className="mb-6 rounded-3xl border border-slate-800 bg-slate-950/70 p-8">
          <p className="mb-3 text-sm text-blue-400">Travel Workspace</p>

          <h1 className="text-4xl font-bold">{workspace.title}</h1>

          <p className="mt-3 max-w-3xl text-slate-400">
            {workspace.description ||
              "Plan route, weather, budget, itinerary, and recommendations from here."}
          </p>

          {route && (
            <div className="mt-5 flex items-center gap-3 text-slate-300">
              <MapPin size={20} />
              <span>
                {route.origin} → {route.destination}
              </span>
            </div>
          )}
        </section>

        <section className="mb-8 rounded-3xl border border-slate-800 bg-slate-950 p-6">
          <div className="mb-5">
            <h2 className="text-2xl font-semibold">Route Management</h2>
            <p className="mt-2 text-sm text-slate-400">
              Select an existing route or create a new one for this workspace.
            </p>
          </div>

          {routes.length > 0 ? (
            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Selected Route
              </label>

              <select
                value={selectedRouteId}
                onChange={(e) => handleSelectRoute(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                {routes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.origin} → {item.destination} ({item.transportMode})
                  </option>
                ))}
              </select>

              {routeDataLoading && (
                <p className="mt-3 text-sm text-slate-400">
                  Loading selected route data...
                </p>
              )}
            </div>
          ) : (
            <div className="mb-5 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-5">
              <h3 className="font-semibold">No routes yet</h3>
              <p className="mt-2 text-sm text-slate-400">
                Create your first route below to start generating travel
                intelligence.
              </p>
            </div>
          )}

          <CreateRouteForm
            investigationId={id}
            onCreated={handleRouteCreated}
          />
        </section>

        {route && (
          <div className="mb-8">
            <WorkspaceActions
              key={route.id}
              route={route}
              budget={budget}
              onDone={() => loadWorkspace(route.id)}
            />
          </div>
        )}

        {!route ? (
          <section className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
            <h2 className="text-2xl font-semibold">No route added yet</h2>

            <p className="mt-2 text-slate-400">
              Add a route above to start generating weather, budget, itinerary,
              and recommendations.
            </p>
          </section>
        ) : (
          <section className="grid gap-6 lg:grid-cols-2">
            {weather ? (
              <WeatherCard
                location={weather.location}
                temperature={weather.temperature ?? 0}
                feelsLike={weather.feelsLike}
                condition={weather.condition ?? "No weather data"}
                humidity={weather.humidity}
                windSpeed={weather.windSpeed}
                riskLevel={weather.riskLevel ?? "LOW"}
                createdAt={weather.createdAt}
                updatedAt={weather.updatedAt}
              />
            ) : (
              <EmptyCard
                title="🌦 Weather"
                message="No weather snapshot generated yet for this selected route."
              />
            )}

            {forecast.length > 0 ? (
              <ForecastAnalysisCard forecast={forecast} />
            ) : (
              <EmptyCard
                title="📅 Forecast Analysis"
                message="No 5-day forecast analysis generated yet for this selected route."
              />
            )}
            <RouteCard
              origin={route.origin}
              destination={route.destination}
              distanceKm={route.distanceKm ?? 0}
              estimatedTime={
                route.estimatedTime || "Select transport mode to estimate"
              }
              transportMode={route.transportMode}
            />

            <RouteMap
              origin={route.origin}
              destination={route.destination}
              originLat={route.originLat}
              originLng={route.originLng}
              destinationLat={route.destinationLat}
              destinationLng={route.destinationLng}
              transportMode={route.transportMode}
              distanceKm={route.distanceKm}
            />
            {routeOptimization && (
              <RouteOptimizationCard optimization={routeOptimization} />
            )}

            {budget ? (
              <BudgetCard
                totalCost={budget.totalCost}
                perPersonCost={budget.perPersonCost}
                category={budget.budgetCategory}
                fuelCost={budget.fuelCost}
                hotelCost={budget.hotelCost}
                foodCost={budget.foodCost}
                miscCost={budget.miscCost}
                groupSize={budget.groupSize}
                durationDays={budget.durationDays}
                createdAt={budget.createdAt}
                updatedAt={budget.updatedAt}
              />
            ) : (
              <EmptyCard
                title="💰 Budget"
                message="No budget estimate generated yet for this selected route."
              />
            )}

            <div className="lg:col-span-2">
              {itinerary ? (
                <TimelineUI
                  days={itinerary.days}
                  createdAt={itinerary.createdAt}
                  updatedAt={itinerary.updatedAt}
                />
              ) : (
                <EmptyCard
                  title="📅 Itinerary"
                  message="No itinerary generated yet for this selected route."
                />
              )}
            </div>

            <div className="lg:col-span-2">
              <RecommendationCard
                recommendations={
                  recommendations.length > 0
                    ? recommendations
                    : [
                        {
                          title: "No recommendations yet",
                          message:
                            "Generate recommendations for this selected route to view travel intelligence.",
                          severity: "LOW",
                        },
                      ]
                }
              />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function EmptyCard({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm text-slate-400">{message}</p>
    </div>
  );
}
