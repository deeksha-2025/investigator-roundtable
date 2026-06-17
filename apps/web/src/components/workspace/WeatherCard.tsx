import {
  CloudSun,
  MapPin,
  Thermometer,
  ShieldAlert,
  Wind,
  Droplets,
  CalendarClock,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { Card } from "../ui/card";

interface WeatherCardProps {
  location: string;

  temperature?: number | null;
  feelsLike?: number | null;
  condition?: string | null;
  humidity?: number | null;
  windSpeed?: number | null;
  riskLevel?: string | null;

  createdAt?: string;
  updatedAt?: string;
}

function getRiskBadgeClass(riskLevel?: string | null) {
  const risk = riskLevel?.toUpperCase() ?? "LOW";

  if (risk === "HIGH") {
    return "border-red-500/30 bg-red-500/10 text-red-300";
  }

  if (risk === "MEDIUM") {
    return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
  }

  return "border-green-500/30 bg-green-500/10 text-green-300";
}

function formatDateTime(date?: string) {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return parsedDate.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getBestTravelWindow({
  temperature,
  condition,
  humidity,
  windSpeed,
  riskLevel,
}: {
  temperature?: number | null;
  condition?: string | null;
  humidity?: number | null;
  windSpeed?: number | null;
  riskLevel?: string | null;
}) {
  const weather = condition?.toLowerCase() ?? "";
  const risk = riskLevel?.toUpperCase() ?? "LOW";

  if (
    risk === "HIGH" ||
    weather.includes("storm") ||
    weather.includes("thunder") ||
    (windSpeed !== null && windSpeed !== undefined && windSpeed > 12)
  ) {
    return {
      window: "Avoid travel if possible",
      severity: "HIGH",
      reason:
        "Weather risk is high. Delay travel or keep an alternate plan ready.",
    };
  }

  if (
    risk === "MEDIUM" ||
    weather.includes("rain") ||
    weather.includes("drizzle")
  ) {
    return {
      window: "Early morning, 6 AM - 9 AM",
      severity: "MEDIUM",
      reason:
        "Start early to avoid worsening weather, traffic buildup, or afternoon delays.",
    };
  }

  if (temperature !== null && temperature !== undefined && temperature > 35) {
    return {
      window: "Early morning or late evening",
      severity: "MEDIUM",
      reason:
        "Temperature is high. Avoid midday travel and outdoor activity between 12 PM - 4 PM.",
    };
  }

  if (humidity !== null && humidity !== undefined && humidity > 85) {
    return {
      window: "Morning, 6 AM - 10 AM",
      severity: "LOW",
      reason:
        "Humidity is high. Morning travel is usually more comfortable than afternoon travel.",
    };
  }

  return {
    window: "Morning, 6 AM - 10 AM",
    severity: "LOW",
    reason:
      "Weather looks manageable. Morning travel gives better buffer for delays.",
  };
}

export function WeatherCard({
  location,
  temperature,
  feelsLike,
  condition,
  humidity,
  windSpeed,
  riskLevel,
  createdAt,
  updatedAt,
}: WeatherCardProps) {
  const risk = riskLevel?.toUpperCase() ?? "LOW";
  const lastGenerated = formatDateTime(updatedAt || createdAt);

  const travelWindow = getBestTravelWindow({
    temperature,
    condition,
    humidity,
    windSpeed,
    riskLevel,
  });

  return (
    <Card>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CloudSun className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold">Weather Intelligence</h3>
          </div>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
            <MapPin className="h-4 w-4" />
            {location}
          </p>

          {lastGenerated && (
            <p className="mt-1 text-xs text-slate-500">
              Last generated: {lastGenerated}
            </p>
          )}
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getRiskBadgeClass(
            riskLevel,
          )}`}
        >
          {risk} RISK
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Thermometer className="h-4 w-4" />
            Temperature
          </div>

          <p className="mt-3 text-3xl font-bold">
            {temperature !== null && temperature !== undefined
              ? `${temperature.toFixed(1)}°C`
              : "N/A"}
          </p>

          {feelsLike !== null && feelsLike !== undefined && (
            <p className="mt-1 text-xs text-slate-500">
              Feels like {feelsLike.toFixed(1)}°C
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ShieldAlert className="h-4 w-4" />
            Condition
          </div>

          <p className="mt-3 text-2xl font-bold">{condition || "Unknown"}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Droplets className="h-4 w-4" />
            Humidity
          </div>

          <p className="mt-3 text-2xl font-bold">
            {humidity !== null && humidity !== undefined
              ? `${humidity}%`
              : "N/A"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Wind className="h-4 w-4" />
            Wind Speed
          </div>

          <p className="mt-3 text-2xl font-bold">
            {windSpeed !== null && windSpeed !== undefined
              ? `${windSpeed} m/s`
              : "N/A"}
          </p>
        </div>
      </div>

      <div
        className={`mt-5 rounded-2xl border p-4 ${getRiskBadgeClass(
          travelWindow.severity,
        )}`}
      >
        <div className="mb-2 flex items-center gap-2">
          {travelWindow.severity === "HIGH" ? (
            <AlertTriangle className="h-5 w-5" />
          ) : (
            <ShieldCheck className="h-5 w-5" />
          )}

          <h4 className="font-semibold">Best Travel Window</h4>
        </div>

        <p className="flex items-center gap-2 text-lg font-bold">
          <CalendarClock className="h-5 w-5" />
          {travelWindow.window}
        </p>

        <p className="mt-2 text-sm leading-6 opacity-90">
          {travelWindow.reason}
        </p>
      </div>
    </Card>
  );
}
