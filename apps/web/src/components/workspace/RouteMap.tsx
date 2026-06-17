"use client";

import dynamic from "next/dynamic";

type RouteMapProps = {
  origin: string;
  destination: string;
  originLat?: number | null;
  originLng?: number | null;
  destinationLat?: number | null;
  destinationLng?: number | null;
  transportMode?: string | null;
  distanceKm?: number | null;
};

const MapPreview = dynamic<RouteMapProps>(() => import("./RouteMapClient"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] items-center justify-center rounded-3xl border border-slate-800 bg-slate-950/70 text-slate-400">
      Loading map...
    </div>
  ),
});

export function RouteMap(props: RouteMapProps) {
  const hasCoordinates =
    props.originLat !== null &&
    props.originLat !== undefined &&
    props.originLng !== null &&
    props.originLng !== undefined &&
    props.destinationLat !== null &&
    props.destinationLat !== undefined &&
    props.destinationLng !== null &&
    props.destinationLng !== undefined;

  if (!hasCoordinates) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-800 bg-slate-950/70 p-6 text-slate-400">
        Map preview is unavailable because route coordinates are missing.
      </div>
    );
  }

  return <MapPreview {...props} />;
}
