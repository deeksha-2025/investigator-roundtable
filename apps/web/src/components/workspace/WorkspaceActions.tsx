"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { BudgetEstimate, RoutePlan } from "@/types/workspace";
import { generateWeatherForecast } from "@/services/workspace.service";

type WorkspaceActionsProps = {
  route: RoutePlan;
  budget?: BudgetEstimate | null;
  onDone: () => void | Promise<void>;
};

export function WorkspaceActions({
  route,
  budget,
  onDone,
}: WorkspaceActionsProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  const [weatherLocation, setWeatherLocation] = useState(route.destination);
  const [lat, setLat] = useState(route.destinationLat?.toString() || "");
  const [lng, setLng] = useState(route.destinationLng?.toString() || "");

  const [travelerType, setTravelerType] = useState("BUDGET");
  const [vehicleType, setVehicleType] = useState("SEDAN");
  const [destinationTier, setDestinationTier] = useState("TIER_2");
  const [groupSize, setGroupSize] = useState("2");
  const [hotelStarRating, setHotelStarRating] = useState("3");
  const [durationDays, setDurationDays] = useState("3");
  const [itineraryStartDate, setItineraryStartDate] = useState("");

  useEffect(() => {
    setWeatherLocation(route.destination);
    setLat(route.destinationLat?.toString() || "");
    setLng(route.destinationLng?.toString() || "");
    setMessage("");
  }, [route.id, route.destination, route.destinationLat, route.destinationLng]);

  useEffect(() => {
    if (!budget) return;

    if (budget.travelerType) {
      setTravelerType(budget.travelerType);
    }

    if (budget.vehicleType) {
      setVehicleType(budget.vehicleType);
    }

    if (budget.destinationTier) {
      setDestinationTier(budget.destinationTier);
    }

    if (budget.groupSize) {
      setGroupSize(String(budget.groupSize));
    }

    if (budget.hotelStarRating) {
      setHotelStarRating(String(budget.hotelStarRating));
    }

    if (budget.durationDays) {
      setDurationDays(String(budget.durationDays));
    }
  }, [budget]);

  async function runAction(actionName: string, callback: () => Promise<void>) {
    try {
      setLoadingAction(actionName);
      setMessage("");

      await callback();
      await onDone();

      setMessage(`${actionName} completed successfully.`);
      setMessageType("success");
    } catch (err: any) {
      console.error(`${actionName} error:`, err);

      setMessage(err.response?.data?.message || `${actionName} failed.`);
      setMessageType("error");
    } finally {
      setLoadingAction(null);
    }
  }

  function generateWeather() {
    if (!weatherLocation.trim()) {
      setMessage("Weather location is required.");
      return;
    }

    if (!lat || !lng) {
      setMessage("Latitude and longitude are required.");
      return;
    }

    return runAction("Weather", async () => {
      await api.post("/weather/snapshot", {
        routePlanId: route.id,
        location: weatherLocation.trim(),
        lat: Number(lat),
        lng: Number(lng),
      });
    });
  }

  function generateBudget() {
    const group = Number(groupSize);
    const hotel = Number(hotelStarRating);
    const days = Number(durationDays);

    if (group <= 0 || hotel <= 0 || days <= 0) {
      setMessage("Group size, hotel rating, and days must be valid numbers.");
      return;
    }

    return runAction("Budget", async () => {
      await api.post("/budget/estimate", {
        routePlanId: route.id,
        travelerType,
        vehicleType,
        destinationTier,
        groupSize: group,
        hotelStarRating: hotel,
        durationDays: days,
      });
    });
  }

  function generateItinerary() {
    const days = Number(durationDays);

    if (!Number.isInteger(days) || days <= 0) {
      setMessage("Duration days must be valid.");
      setMessageType("error");
      return;
    }

    const startDate = itineraryStartDate
      ? new Date(itineraryStartDate)
      : undefined;

    if (startDate && Number.isNaN(startDate.getTime())) {
      setMessage("Invalid start date.");
      setMessageType("error");
      return;
    }

    return runAction("Itinerary", async () => {
      await api.post(`/itinerary/${route.id}`, {
        destination: route.destination,
        totalDays: days,
        travelerType,
        startDate: startDate?.toISOString(),
        stops: [
          {
            placeName: `${route.origin} Departure`,
            category: "TRANSPORT",
            duration: 60,
          },
          {
            placeName: `${route.destination} Arrival`,
            category: "ACCOMMODATION",
            duration: 45,
          },
          {
            placeName: `${route.destination} Local Exploration`,
            category: "SIGHTSEEING",
            duration: 120,
          },
        ],
      });
    });
  }

  function generateRecommendations() {
    return runAction("Recommendations", async () => {
      await api.post(`/recommendations/${route.id}`);
    });
  }

  const isLoading = loadingAction !== null;

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
      <h2 className="text-xl font-semibold">Travel Intelligence Actions</h2>

      <p className="mt-2 text-sm text-slate-400">
        Generate weather intelligence, budget estimates, itinerary plans, and
        smart recommendations for this selected route.
      </p>

      <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-2">
        <ActionPanel title="🌦 Generate Weather">
          <Input
            value={weatherLocation}
            onChange={(e) => setWeatherLocation(e.target.value)}
            placeholder="Location"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="Latitude"
              type="number"
              step="any"
            />

            <Input
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="Longitude"
              type="number"
              step="any"
            />
          </div>

          <Button
            onClick={generateWeather}
            disabled={isLoading || !lat || !lng}
            className="mt-auto w-full"
          >
            {loadingAction === "Weather"
              ? "Generating Weather..."
              : "Generate Weather"}
          </Button>

          <button
            type="button"
            disabled={!!loadingAction}
            onClick={() =>
              runAction("Forecast Analysis", async () => {
                if (!route.destinationLat || !route.destinationLng) {
                  throw new Error("Destination coordinates missing.");
                }

                await generateWeatherForecast({
                  routePlanId: route.id,
                  location: route.destination,
                  lat: route.destinationLat,
                  lng: route.destinationLng,
                });
              })
            }
            className="w-full rounded-xl border border-slate-700 px-4 py-3 font-semibold text-slate-200 transition hover:border-blue-500 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingAction === "Forecast Analysis"
              ? "Generating Forecast..."
              : "Generate Forecast"}
          </button>
        </ActionPanel>

        <ActionPanel title="💰 Generate Budget">
          <select
            value={travelerType}
            onChange={(e) => setTravelerType(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="BUDGET">Budget</option>
            <option value="MID_RANGE">Mid Range</option>
            <option value="LUXURY">Luxury</option>
          </select>

          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="SEDAN">Sedan</option>
            <option value="SUV">SUV</option>
            <option value="TRAIN">Train</option>
            <option value="FLIGHT">Flight</option>
          </select>

          <select
            value={destinationTier}
            onChange={(e) => setDestinationTier(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="TIER_1">Tier 1</option>
            <option value="TIER_2">Tier 2</option>
            <option value="TIER_3">Tier 3</option>
          </select>

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              value={groupSize}
              onChange={(e) => setGroupSize(e.target.value)}
              placeholder="Group"
              type="number"
              min="1"
            />

            <Input
              value={hotelStarRating}
              onChange={(e) => setHotelStarRating(e.target.value)}
              placeholder="Hotel"
              type="number"
              min="1"
              max="5"
            />

            <Input
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              placeholder="Days"
              type="number"
              min="1"
            />
          </div>

          <Button
            onClick={generateBudget}
            disabled={isLoading}
            className="mt-auto w-full"
          >
            {loadingAction === "Budget"
              ? "Generating Budget..."
              : "Generate Budget"}
          </Button>
        </ActionPanel>

        <ActionPanel title="📅 Generate Itinerary">
          <Input
            type="date"
            value={itineraryStartDate}
            onChange={(e) => setItineraryStartDate(e.target.value)}
          />

          <p className="text-sm leading-6 text-slate-400">
            Generate a starter itinerary using the selected route information.
          </p>

          <Button
            onClick={generateItinerary}
            disabled={isLoading}
            className="mt-auto w-full"
          >
            {loadingAction === "Itinerary"
              ? "Generating Itinerary..."
              : "Generate Itinerary"}
          </Button>
        </ActionPanel>

        <ActionPanel title="🤖 Generate Recommendations">
          <p className="text-sm leading-6 text-slate-400">
            Analyze route, weather, budget, and itinerary data to generate smart
            travel suggestions.
          </p>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 text-sm text-slate-400">
            Best used after generating weather, budget, and itinerary for this
            route.
          </div>

          <Button
            onClick={generateRecommendations}
            disabled={isLoading}
            className="mt-auto w-full"
          >
            {loadingAction === "Recommendations"
              ? "Generating Recommendations..."
              : "Generate Recommendations"}
          </Button>
        </ActionPanel>
      </div>

      {message && (
        <p
          className={`mt-5 rounded-xl border p-3 text-sm ${
            messageType === "error"
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-green-500/30 bg-green-500/10 text-green-300"
          }`}
        >
          {message}
        </p>
      )}
    </section>
  );
}

function ActionPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full min-h-[310px] flex-col rounded-2xl border border-slate-800 p-5">
      <h3 className="mb-4 font-semibold">{title}</h3>

      <div className="flex flex-1 flex-col gap-3">{children}</div>
    </div>
  );
}
