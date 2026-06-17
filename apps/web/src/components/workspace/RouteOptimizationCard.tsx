import {
  Bus,
  Car,
  CircleGauge,
  Plane,
  ShieldCheck,
  Sparkles,
  Train,
  Wallet,
} from "lucide-react";
import { Card } from "../ui/card";
import type {
  RouteOptimization,
  RouteOptimizationOption,
} from "@/types/workspace";

type RouteOptimizationCardProps = {
  optimization: RouteOptimization;
};

function formatMode(mode: string) {
  return mode
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getModeIcon(mode: string) {
  const value = mode.toUpperCase();

  if (value === "FLIGHT") return <Plane className="h-4 w-4" />;
  if (value === "TRAIN") return <Train className="h-4 w-4" />;
  if (value === "BUS") return <Bus className="h-4 w-4" />;

  return <Car className="h-4 w-4" />;
}

function getScoreClass(score: number) {
  if (score >= 70) {
    return "border-green-500/30 bg-green-500/10 text-green-300";
  }

  if (score >= 50) {
    return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
  }

  return "border-red-500/30 bg-red-500/10 text-red-300";
}

function ScoreRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="flex items-center gap-2 text-slate-400">
        {icon}
        {label}
      </span>

      <span className="shrink-0 font-semibold text-slate-200">{value}/100</span>
    </div>
  );
}

function OptionCard({
  option,
  isBest,
}: {
  option: RouteOptimizationOption;
  isBest: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        isBest
          ? "border-blue-500/40 bg-blue-500/10"
          : "border-slate-800 bg-slate-900/60"
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-semibold">
            {getModeIcon(option.mode)}
            {formatMode(option.mode)}
          </p>

          <p className="mt-1 text-sm leading-6 text-slate-400">
            {option.distanceKm.toLocaleString()} km
            <span className="mx-2 text-slate-600">•</span>
            {option.estimatedTime}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${getScoreClass(
            option.totalScore,
          )}`}
        >
          {option.totalScore}
        </span>
      </div>

      <div className="space-y-2">
        <ScoreRow
          label="Speed"
          value={option.speedScore}
          icon={<CircleGauge className="h-4 w-4" />}
        />

        <ScoreRow
          label="Cost"
          value={option.costScore}
          icon={<Wallet className="h-4 w-4" />}
        />

        <ScoreRow
          label="Comfort"
          value={option.comfortScore}
          icon={<Sparkles className="h-4 w-4" />}
        />

        <ScoreRow
          label="Safety"
          value={option.safetyScore}
          icon={<ShieldCheck className="h-4 w-4" />}
        />
      </div>

      <p className="mt-4 border-t border-slate-800 pt-3 text-sm leading-7 text-slate-400">
        {option.recommendation}
      </p>
    </div>
  );
}

export function RouteOptimizationCard({
  optimization,
}: RouteOptimizationCardProps) {
  return (
    <Card>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold">Route Optimization</h3>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Compares transport modes using speed, cost, comfort, and safety.
          </p>
        </div>

        <span className="w-fit rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          Best: {formatMode(optimization.bestMode)}
        </span>
      </div>

      <div className="mb-5 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4">
        <p className="text-sm text-blue-300">Recommended Mode</p>

        <p className="mt-2 flex items-center gap-2 text-2xl font-bold">
          {getModeIcon(optimization.bestMode)}
          {formatMode(optimization.bestMode)}
        </p>

        <p className="mt-2 text-sm leading-6 text-slate-300">
          {optimization.reason}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {optimization.options.map((option) => (
          <OptionCard
            key={option.mode}
            option={option}
            isBest={
              option.mode.toUpperCase() === optimization.bestMode.toUpperCase()
            }
          />
        ))}
      </div>
    </Card>
  );
}
