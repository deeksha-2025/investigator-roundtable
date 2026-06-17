import {
  Bus,
  Car,
  MapPinned,
  Navigation,
  Plane,
  Route,
  Timer,
  Train,
} from "lucide-react";
import { Card } from "../ui/card";

interface RouteCardProps {
  origin: string;
  destination: string;
  distanceKm: number;
  estimatedTime: string;
  transportMode?: string | null;
}

function getTransportMeta(mode?: string | null) {
  const value = mode?.toLowerCase();

  if (value === "flight") {
    return {
      label: "Flight",
      icon: <Plane className="h-4 w-4" />,
      className: "border-purple-500/30 bg-purple-500/10 text-purple-300",
    };
  }

  if (value === "train") {
    return {
      label: "Train",
      icon: <Train className="h-4 w-4" />,
      className: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
    };
  }

  if (value === "bus") {
    return {
      label: "Bus",
      icon: <Bus className="h-4 w-4" />,
      className: "border-green-500/30 bg-green-500/10 text-green-300",
    };
  }

  return {
    label: "Car",
    icon: <Car className="h-4 w-4" />,
    className: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  };
}

export function RouteCard({
  origin,
  destination,
  distanceKm,
  estimatedTime,
  transportMode,
}: RouteCardProps) {
  const transport = getTransportMeta(transportMode);

  return (
    <Card>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Navigation className="h-5 w-5 text-blue-400" />
          <h3 className="text-xl font-semibold">Route Intelligence</h3>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${transport.className}`}
        >
          {transport.icon}
          {transport.label}
        </span>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <MapPinned className="h-4 w-4" />
            Selected Route
          </p>

          <p className="mt-3 text-lg font-semibold">
            {origin} <span className="text-blue-400">→</span> {destination}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="flex items-center gap-2 text-sm text-slate-400">
              <Route className="h-4 w-4" />
              Distance
            </p>

            <p className="mt-3 text-2xl font-bold">
              {distanceKm.toLocaleString()} km
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="flex items-center gap-2 text-sm text-slate-400">
              <Timer className="h-4 w-4" />
              Estimated Time
            </p>

            <p className="mt-3 text-2xl font-bold">{estimatedTime}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
