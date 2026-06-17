"use client";

import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
} from "react-leaflet";
import { Card } from "../ui/card";
import { MapPinned, Navigation } from "lucide-react";

type RouteMapClientProps = {
  origin: string;
  destination: string;
  originLat?: number | null;
  originLng?: number | null;
  destinationLat?: number | null;
  destinationLng?: number | null;
  transportMode?: string | null;
  distanceKm?: number | null;
};

function formatMode(mode?: string | null) {
  if (!mode) return "Route";

  return mode
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function RouteMapClient({
  origin,
  destination,
  originLat,
  originLng,
  destinationLat,
  destinationLng,
  transportMode,
  distanceKm,
}: RouteMapClientProps) {
  if (!originLat || !originLng || !destinationLat || !destinationLng) {
    return null;
  }

  const originPosition: [number, number] = [originLat, originLng];
  const destinationPosition: [number, number] = [
    destinationLat,
    destinationLng,
  ];

  const center: [number, number] = [
    (originLat + destinationLat) / 2,
    (originLng + destinationLng) / 2,
  ];

  const routeLine: [number, number][] = [originPosition, destinationPosition];

  return (
    <Card>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <MapPinned className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold">Route Map Preview</h3>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            {origin} <span className="text-blue-400">→</span> {destination}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            {formatMode(transportMode)}
          </span>

          {distanceKm !== null && distanceKm !== undefined && (
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-300">
              {distanceKm.toLocaleString()} km
            </span>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-800">
        <MapContainer
          center={center}
          zoom={5}
          scrollWheelZoom={false}
          className="h-[360px] w-full"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Polyline
            positions={routeLine}
            pathOptions={{
              color: "#60a5fa",
              weight: 4,
            }}
          />

          <CircleMarker
            center={originPosition}
            radius={8}
            pathOptions={{
              color: "#22c55e",
              fillColor: "#22c55e",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <strong>Origin</strong>
              <br />
              {origin}
            </Popup>
          </CircleMarker>

          <CircleMarker
            center={destinationPosition}
            radius={8}
            pathOptions={{
              color: "#f97316",
              fillColor: "#f97316",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <strong>Destination</strong>
              <br />
              {destination}
            </Popup>
          </CircleMarker>
        </MapContainer>
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Navigation className="h-3 w-3" />
        This preview shows the route direction between origin and destination.
      </p>
    </Card>
  );
}
