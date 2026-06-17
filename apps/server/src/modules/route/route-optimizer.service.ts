import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/app-error.js";

type TransportMode = "CAR" | "BUS" | "TRAIN" | "FLIGHT" | "TWO_WHEELER";

type OptimizedRouteOption = {
  mode: TransportMode;
  distanceKm: number;
  estimatedTime: string;
  estimatedHours: number;
  comfortScore: number;
  costScore: number;
  speedScore: number;
  safetyScore: number;
  totalScore: number;
  recommendation: string;
};

const MODE_CONFIG: Record<
  TransportMode,
  {
    avgSpeed: number;
    distanceMultiplier: number;
    comfort: number;
    cost: number;
    safety: number;
  }
> = {
  CAR: {
    avgSpeed: 65,
    distanceMultiplier: 1.25,
    comfort: 75,
    cost: 65,
    safety: 70,
  },
  BUS: {
    avgSpeed: 55,
    distanceMultiplier: 1.25,
    comfort: 55,
    cost: 85,
    safety: 65,
  },
  TRAIN: {
    avgSpeed: 75,
    distanceMultiplier: 1.15,
    comfort: 80,
    cost: 80,
    safety: 85,
  },
  FLIGHT: {
    avgSpeed: 900,
    distanceMultiplier: 1,
    comfort: 85,
    cost: 45,
    safety: 90,
  },
  TWO_WHEELER: {
    avgSpeed: 45,
    distanceMultiplier: 1.3,
    comfort: 35,
    cost: 90,
    safety: 40,
  },
};

export async function optimizeRoute(routePlanId: string, userId: string) {
  const routePlan = await prisma.routePlan.findFirst({
    where: {
      id: routePlanId,
      investigation: {
        userId,
      },
    },
  });

  if (!routePlan) {
    throw new AppError("Route plan not found", 404);
  }

  if (
    routePlan.originLat === null ||
    routePlan.originLng === null ||
    routePlan.destinationLat === null ||
    routePlan.destinationLng === null
  ) {
    throw new AppError(
      "Route coordinates are missing. Create route intelligence first.",
      400,
    );
  }

  const straightDistanceKm = calculateHaversineDistance(
    routePlan.originLat,
    routePlan.originLng,
    routePlan.destinationLat,
    routePlan.destinationLng,
  );

  const modes: TransportMode[] = [
    "CAR",
    "BUS",
    "TRAIN",
    "FLIGHT",
    "TWO_WHEELER",
  ];

  const options = modes
    .map((mode) => buildOptimizedOption(mode, straightDistanceKm))
    .filter((option) => isModePractical(option.mode, straightDistanceKm))
    .sort((a, b) => b.totalScore - a.totalScore);

  const bestOption = options[0];

  if (!bestOption) {
    throw new AppError(
      "No practical transport mode available for this route",
      400,
    );
  }

  return {
    routePlanId,
    origin: routePlan.origin,
    destination: routePlan.destination,
    currentMode: routePlan.transportMode,
    bestMode: bestOption.mode,
    reason: getBestModeReason(bestOption.mode, straightDistanceKm),
    options,
  };
}

function buildOptimizedOption(
  mode: TransportMode,
  straightDistanceKm: number,
): OptimizedRouteOption {
  const config = MODE_CONFIG[mode];

  const distanceKm = straightDistanceKm * config.distanceMultiplier;

  const estimatedHours = distanceKm / config.avgSpeed;

  const speedScore = calculateSpeedScore(estimatedHours);

  const distancePenalty = calculateDistancePenalty(mode, straightDistanceKm);

  const totalScore = Math.round(
    speedScore * 0.35 +
      config.cost * 0.2 +
      config.comfort * 0.2 +
      config.safety * 0.25 -
      distancePenalty,
  );

  return {
    mode,
    distanceKm: Number(distanceKm.toFixed(2)),
    estimatedTime: `${estimatedHours.toFixed(1)} hours`,
    estimatedHours: Number(estimatedHours.toFixed(1)),
    comfortScore: config.comfort,
    costScore: config.cost,
    speedScore,
    safetyScore: config.safety,
    totalScore,
    recommendation: getModeRecommendation(
      mode,
      straightDistanceKm,
      estimatedHours,
    ),
  };
}

function calculateSpeedScore(estimatedHours: number) {
  if (estimatedHours <= 2) return 95;
  if (estimatedHours <= 5) return 85;
  if (estimatedHours <= 8) return 70;
  if (estimatedHours <= 12) return 55;
  if (estimatedHours <= 18) return 40;

  return 25;
}

function calculateDistancePenalty(mode: TransportMode, distanceKm: number) {
  if (mode === "TWO_WHEELER" && distanceKm > 250) {
    return 45;
  }

  if (mode === "BUS" && distanceKm > 800) {
    return 20;
  }

  if (mode === "CAR" && distanceKm > 900) {
    return 25;
  }

  if (mode === "FLIGHT" && distanceKm < 300) {
    return 35;
  }

  return 0;
}

function isModePractical(mode: TransportMode, distanceKm: number) {
  if (mode === "TWO_WHEELER" && distanceKm > 500) {
    return false;
  }

  if (mode === "FLIGHT" && distanceKm < 150) {
    return false;
  }

  return true;
}

function getModeRecommendation(
  mode: TransportMode,
  distanceKm: number,
  estimatedHours: number,
) {
  if (mode === "FLIGHT") {
    return distanceKm > 800
      ? "Best for long-distance travel. Keep airport transfer and check-in buffer."
      : "Useful only if airport access is convenient.";
  }

  if (mode === "TRAIN") {
    return "Balanced option for comfort, safety, and cost on medium-to-long routes.";
  }

  if (mode === "BUS") {
    return estimatedHours > 10
      ? "Budget-friendly but tiring. Prefer overnight bus with rest stops."
      : "Good budget option for moderate distances.";
  }

  if (mode === "CAR") {
    return estimatedHours > 8
      ? "Flexible but tiring. Add rest stops and avoid night driving."
      : "Good flexible option for short-to-medium road trips.";
  }

  return "Suitable only for short-distance trips with good weather and road conditions.";
}

function getBestModeReason(mode: TransportMode, distanceKm: number) {
  if (mode === "FLIGHT") {
    return `Flight is recommended because the route is around ${Math.round(
      distanceKm,
    )} km, making speed the biggest advantage.`;
  }

  if (mode === "TRAIN") {
    return "Train gives the best balance of comfort, cost, and safety for this route.";
  }

  if (mode === "CAR") {
    return "Car is recommended because it provides flexibility with reasonable travel time.";
  }

  if (mode === "BUS") {
    return "Bus is recommended as a budget-friendly option for this distance.";
  }

  return "Two-wheeler is only recommended for short routes.";
}

function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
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
}
