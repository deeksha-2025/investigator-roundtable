import { geocodeLocation } from "./geocoding.service.js";
import { getDirections } from "./directions.service.js";

const calculateHaversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) => {
  const R = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const getRouteIntelligence = async (
  origin: string,
  destination: string,
  transportMode: string,
) => {
  const originData = await geocodeLocation(origin);
  const destinationData = await geocodeLocation(destination);

  const [originLng, originLat] = originData.coordinates;

  const [destinationLng, destinationLat] = destinationData.coordinates;

  console.log("Transport mode received:", transportMode);

  const mode = transportMode.toLowerCase();

  const straightDistanceKm = calculateHaversineDistance(
    originLat,
    originLng,
    destinationLat,
    destinationLng,
  );

  if (mode === "flight") {
    return {
      origin: {
        name: originData.label,
        coordinates: originData.coordinates,
      },

      destination: {
        name: destinationData.label,
        coordinates: destinationData.coordinates,
      },

      distanceKm: Number(straightDistanceKm.toFixed(2)),

      estimatedTime: `${(straightDistanceKm / 900).toFixed(1)} hours`,

      geometry: null,
    };
  }

  try {
    const directions = await getDirections(
      originData.coordinates,
      destinationData.coordinates,
    );

    return {
      origin: {
        name: originData.label,
        coordinates: originData.coordinates,
      },

      destination: {
        name: destinationData.label,
        coordinates: destinationData.coordinates,
      },

      distanceKm: Number(directions.distanceKm.toFixed(2)),

      estimatedTime: `${directions.durationHours.toFixed(1)} hours`,

      geometry: directions.geometry,
    };
  } catch (error) {
    console.error("Directions API fallback used:", error);

    const fallbackDistanceKm = straightDistanceKm * getRoadMultiplier(mode);

    return {
      origin: {
        name: originData.label,
        coordinates: originData.coordinates,
      },

      destination: {
        name: destinationData.label,
        coordinates: destinationData.coordinates,
      },

      distanceKm: Number(fallbackDistanceKm.toFixed(2)),

      estimatedTime: `${(fallbackDistanceKm / getAverageSpeed(mode)).toFixed(
        1,
      )} hours`,

      geometry: null,
    };
  }
};

function getRoadMultiplier(mode: string) {
  if (mode === "train") return 1.15;
  if (mode === "bus") return 1.25;
  if (mode === "two_wheeler") return 1.3;
  if (mode === "two-wheeler") return 1.3;

  return 1.25;
}

function getAverageSpeed(mode: string) {
  if (mode === "train") return 70;
  if (mode === "bus") return 55;
  if (mode === "two_wheeler") return 45;
  if (mode === "two-wheeler") return 45;

  return 65;
}
