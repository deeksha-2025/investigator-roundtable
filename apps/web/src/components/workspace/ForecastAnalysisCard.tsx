import {
  AlertTriangle,
  CalendarDays,
  CloudRain,
  CloudSun,
  Droplets,
  ShieldCheck,
  Thermometer,
  Wind,
} from "lucide-react";
import { Card } from "../ui/card";
import type { WeatherForecast } from "@/types/workspace";

type ForecastAnalysisCardProps = {
  forecast: WeatherForecast[];
};

function getRiskClass(risk?: string | null) {
  const value = risk?.toUpperCase();

  if (value === "HIGH") {
    return "border-red-500/30 bg-red-500/10 text-red-300";
  }

  if (value === "MEDIUM") {
    return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
  }

  return "border-green-500/30 bg-green-500/10 text-green-300";
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function getBestTravelDay(forecast: WeatherForecast[]) {
  const score = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
  } as const;

  return [...forecast].sort((a, b) => {
    const aRiskKey = a.riskLevel?.toUpperCase() as keyof typeof score;

    const bRiskKey = b.riskLevel?.toUpperCase() as keyof typeof score;

    const aRisk = score[aRiskKey] ?? score.LOW;
    const bRisk = score[bRiskKey] ?? score.LOW;

    if (aRisk !== bRisk) {
      return aRisk - bRisk;
    }

    return (a.rainChance ?? 0) - (b.rainChance ?? 0);
  })[0];
}

export function ForecastAnalysisCard({ forecast }: ForecastAnalysisCardProps) {
  if (!forecast.length) {
    return (
      <Card>
        <div className="flex items-center gap-2">
          <CloudSun className="h-5 w-5 text-blue-400" />
          <h3 className="text-xl font-semibold">Forecast Analysis</h3>
        </div>

        <p className="mt-3 text-sm text-slate-400">
          No forecast analysis generated yet.
        </p>
      </Card>
    );
  }

  const bestDay = getBestTravelDay(forecast);

  return (
    <Card>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CloudSun className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold">Forecast Analysis</h3>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            5-day weather outlook and travel risk analysis.
          </p>
        </div>

        <span className="w-fit rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          {forecast.length} Days
        </span>
      </div>

      {bestDay && (
        <div
          className={`mb-5 rounded-2xl border p-4 ${getRiskClass(
            bestDay.riskLevel,
          )}`}
        >
          <div className="mb-2 flex items-center gap-2">
            {bestDay.riskLevel === "HIGH" ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <ShieldCheck className="h-5 w-5" />
            )}

            <h4 className="font-semibold">Best Travel Day</h4>
          </div>

          <p className="text-lg font-bold">
            {formatDate(bestDay.forecastDate)}
          </p>

          <p className="mt-2 text-sm leading-6 opacity-90">
            {bestDay.recommendation ||
              "This day has the most favorable forecast conditions."}
          </p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {forecast.map((day) => (
          <div
            key={day.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                  <CalendarDays className="h-4 w-4 text-blue-400" />
                  {formatDate(day.forecastDate)}
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  {day.condition || "Unknown"}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${getRiskClass(
                  day.riskLevel,
                )}`}
              >
                {day.riskLevel || "LOW"}
              </span>
            </div>

            <div className="space-y-2 text-sm text-slate-400">
              <p className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4" />
                  Temp
                </span>
                <span className="text-right font-medium text-slate-200">
                  {day.minTemp}° / {day.maxTemp}°
                </span>
              </p>

              <p className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CloudRain className="h-4 w-4" />
                  Rain
                </span>
                <span className="font-medium text-slate-200">
                  {day.rainChance ?? 0}%
                </span>
              </p>

              <p className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Droplets className="h-4 w-4" />
                  Humidity
                </span>
                <span className="font-medium text-slate-200">
                  {day.humidity ?? "N/A"}%
                </span>
              </p>

              <p className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Wind className="h-4 w-4" />
                  Wind
                </span>
                <span className="font-medium text-slate-200">
                  {day.windSpeed ?? "N/A"} m/s
                </span>
              </p>
            </div>

            {day.recommendation && (
              <p className="mt-3 border-t border-slate-800 pt-3 text-xs leading-5 text-slate-500">
                {day.recommendation}
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
