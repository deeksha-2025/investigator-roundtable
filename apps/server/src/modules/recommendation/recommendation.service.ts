import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/app-error.js";
import {
  AgentRecommendationInput,
  RecommendationResult,
} from "./recommendation.types.js";

// ─────────────────────────────────────────
// WEATHER AGENT
// ─────────────────────────────────────────
const runWeatherAgent = (
  snapshots: {
    location: string;
    temperature: number | null;
    condition: string | null;
    humidity: number | null;
    windSpeed: number | null;
    riskLevel: string | null;
  }[],
): AgentRecommendationInput[] => {
  const items: AgentRecommendationInput[] = [];

  for (const snap of snapshots) {
    const loc = snap.location;
    const condition = snap.condition?.toLowerCase() ?? "";

    if (snap.riskLevel === "HIGH") {
      items.push({
        type: "WEATHER",
        severity: "HIGH",
        title: "High Weather Risk",
        message: `High weather risk detected at ${loc}. Conditions are dangerous.`,
        action: "Consider rescheduling or choosing an alternate route.",
      });
    } else if (snap.riskLevel === "MEDIUM") {
      items.push({
        type: "WEATHER",
        severity: "MEDIUM",
        title: "Moderate Weather Risk",
        message: `Moderate weather risk at ${loc}.`,
        action: "Carry rain gear and check forecasts before departure.",
      });
    }

    if (
      condition.includes("rain") ||
      condition.includes("storm") ||
      condition.includes("thunder")
    ) {
      items.push({
        type: "WEATHER",
        severity: "HIGH",
        title: "Adverse Conditions Ahead",
        message: `${snap.condition} expected near ${loc}.`,
        action: "Avoid high-altitude passes and plan for delays.",
      });
    }

    if (snap.temperature !== null) {
      if (snap.temperature > 40) {
        items.push({
          type: "WEATHER",
          severity: "MEDIUM",
          title: "Extreme Heat Warning",
          message: `Temperature at ${loc} exceeds 40°C.`,
          action: "Plan outdoor activities before 10 AM or after 5 PM.",
        });
      } else if (snap.temperature < 5) {
        items.push({
          type: "WEATHER",
          severity: "MEDIUM",
          title: "Sub-Zero Conditions",
          message: `Very cold temperatures near ${loc}.`,
          action: "Carry warm layers and check road/pass status before travel.",
        });
      }
    }

    if (snap.windSpeed !== null && snap.windSpeed > 40) {
      items.push({
        type: "WEATHER",
        severity: "HIGH",
        title: "High Wind Speed",
        message: `Wind speed of ${snap.windSpeed} km/h detected at ${loc}.`,
        action: "Two-wheelers and high-sided vehicles not advised.",
      });
    }

    if (snap.humidity !== null && snap.humidity > 85) {
      items.push({
        type: "WEATHER",
        severity: "LOW",
        title: "High Humidity",
        message: `Humidity above 85% at ${loc}.`,
        action: "Stay hydrated and avoid heavy physical exertion at midday.",
      });
    }
  }

  if (items.length === 0 && snapshots.length > 0) {
    items.push({
      type: "WEATHER",
      severity: "LOW",
      title: "Clear Weather",
      message: "Weather conditions look clear across all locations.",
    });
  }

  return items;
};

// ─────────────────────────────────────────
// BUDGET AGENT
// ─────────────────────────────────────────
const runBudgetAgent = (
  budget: {
    totalCost: number;
    fuelCost: number;
    hotelCost: number;
    groupSize: number;
    vehicleType: string;
    hotelStarRating: number;
    budgetCategory: string;
    distanceKm: number;
    durationDays: number;
    perPersonCost: number;
  } | null,
): AgentRecommendationInput[] => {
  const items: AgentRecommendationInput[] = [];

  if (!budget) {
    items.push({
      type: "BUDGET",
      severity: "LOW",
      title: "No Budget Estimate",
      message: "No budget estimate found for this route.",
      action: "Generate a budget to unlock cost optimization insights.",
    });
    return items;
  }

  const {
    totalCost,
    fuelCost,
    hotelCost,
    groupSize,
    vehicleType,
    hotelStarRating,
    budgetCategory,
    distanceKm,
    durationDays,
    perPersonCost,
  } = budget;

  const fuelRatio = totalCost > 0 ? fuelCost / totalCost : 0;
  if (fuelRatio > 0.5) {
    items.push({
      type: "BUDGET",
      severity: "MEDIUM",
      title: "High Fuel Share",
      message: `Fuel is ${Math.round(fuelRatio * 100)}% of total trip cost.`,
      action: "Consider carpooling or switching to a fuel-efficient vehicle.",
    });
  }

  if (vehicleType === "SUV" && groupSize <= 2) {
    items.push({
      type: "BUDGET",
      severity: "MEDIUM",
      title: "Oversized Vehicle",
      message: "SUV for 2 people adds unnecessary fuel cost.",
      action: "A hatchback or sedan could save ₹2,000–₹4,000 on this trip.",
    });
  }

  if (vehicleType === "SEDAN" && groupSize >= 5) {
    items.push({
      type: "BUDGET",
      severity: "MEDIUM",
      title: "Underpowered Vehicle for Group",
      message: `Sedan may be cramped and inefficient for ${groupSize} people.`,
      action:
        "Upgrade to SUV for better comfort and similar fuel cost per person.",
    });
  }

  const hotelRatio = totalCost > 0 ? hotelCost / totalCost : 0;
  if (hotelRatio > 0.45) {
    items.push({
      type: "BUDGET",
      severity: "MEDIUM",
      title: "High Accommodation Cost",
      message: `Hotel cost is ${Math.round(hotelRatio * 100)}% of total budget.`,
      action: "Explore homestays or budget guesthouses to reduce cost.",
    });
  }

  if (hotelStarRating >= 4 && budgetCategory !== "ULTRA") {
    items.push({
      type: "BUDGET",
      severity: "LOW",
      title: "Hotel Downgrade Opportunity",
      message: `You're booked at ${hotelStarRating}★ hotels on a non-luxury budget.`,
      action: `Switching to ${hotelStarRating - 1}★ could lower accommodation cost by 20–30%.`,
    });
  }

  if (perPersonCost > 15000 && budgetCategory !== "ULTRA") {
    items.push({
      type: "BUDGET",
      severity: "HIGH",
      title: "High Per-Person Cost",
      message: `Per-person cost of ₹${perPersonCost.toLocaleString()} is above expected range.`,
      action: "Review hotel and vehicle choices to bring costs down.",
    });
  }

  const costPerDay = durationDays > 0 ? totalCost / durationDays : 0;
  if (costPerDay > 5000 && budgetCategory === "LOW") {
    items.push({
      type: "BUDGET",
      severity: "HIGH",
      title: "Daily Spend Exceeds Budget",
      message: `Daily spend of ₹${Math.round(costPerDay).toLocaleString()} exceeds low-budget limits.`,
      action: "Adjust accommodation, food, or transport choices.",
    });
  }

  if (distanceKm > 500 && fuelCost < 500) {
    items.push({
      type: "BUDGET",
      severity: "HIGH",
      title: "Fuel Cost Underestimated",
      message: "Fuel cost seems too low for this distance.",
      action: "Recalculate budget with correct vehicle mileage and fuel price.",
    });
  }

  return items;
};

// ─────────────────────────────────────────
// ROUTE AGENT
// ─────────────────────────────────────────
const runRouteAgent = (route: {
  origin: string;
  destination: string;
  distanceKm: number | null;
  estimatedTime: string | null;
  transportMode: string | null;
}): AgentRecommendationInput[] => {
  const items: AgentRecommendationInput[] = [];

  const { origin, destination, distanceKm, estimatedTime, transportMode } =
    route;

  const mode = normalizeTransportMode(transportMode);

  if (mode === "FLIGHT") {
    items.push({
      type: "ROUTE",
      severity: "LOW",
      title: "Airport Timing Buffer",
      message: `Flight route selected from ${origin} to ${destination}.`,
      action:
        "Reach the airport 2–3 hours before departure and keep buffer time for security checks.",
    });

    items.push({
      type: "ROUTE",
      severity: "LOW",
      title: "Baggage and Documents Check",
      message: "Flight travel requires document and baggage planning.",
      action:
        "Verify ID/passport requirements, baggage limits, boarding pass, and terminal details before leaving.",
    });

    if (distanceKm !== null && distanceKm < 300) {
      items.push({
        type: "ROUTE",
        severity: "LOW",
        title: "Flight May Not Be Optimal",
        message: "Flight for under 300 km may cost more time than it saves.",
        action:
          "Compare total door-to-door time with train or road travel before finalizing.",
      });
    }

    if (estimatedTime) {
      const hours = parseEstimatedHours(estimatedTime);

      if (hours >= 6) {
        items.push({
          type: "ROUTE",
          severity: "LOW",
          title: "Long Flight Preparation",
          message: `Estimated flight duration is ${estimatedTime}.`,
          action:
            "Carry essentials, hydrate well, and plan airport transfers in advance.",
        });
      }
    }

    return items;
  }

  if (mode === "TRAIN") {
    items.push({
      type: "ROUTE",
      severity: "LOW",
      title: "Station Timing Buffer",
      message: `Train route selected from ${origin} to ${destination}.`,
      action:
        "Reach the station at least 30–45 minutes early and verify platform details.",
    });

    if (distanceKm !== null && distanceKm > 800) {
      items.push({
        type: "ROUTE",
        severity: "MEDIUM",
        title: "Long Train Journey",
        message: `${distanceKm} km is a long train journey.`,
        action:
          "Book comfortable seats/berths, carry food and water, and keep delay buffer in the plan.",
      });
    }

    if (estimatedTime) {
      const hours = parseEstimatedHours(estimatedTime);

      if (hours > 12) {
        items.push({
          type: "ROUTE",
          severity: "MEDIUM",
          title: "Extended Train Travel",
          message: `Estimated travel time is ${estimatedTime}.`,
          action:
            "Keep backup snacks, charging options, and flexible check-in timing at destination.",
        });
      }
    }

    return items;
  }

  if (mode === "BUS") {
    if (distanceKm !== null) {
      if (distanceKm > 800) {
        items.push({
          type: "ROUTE",
          severity: "HIGH",
          title: "Very Long Bus Route",
          message: `Distance of ${distanceKm} km is very long for bus travel.`,
          action:
            "Prefer an overnight bus with planned rest stops or consider train/flight for comfort.",
        });
      } else if (distanceKm > 500) {
        items.push({
          type: "ROUTE",
          severity: "MEDIUM",
          title: "Long Bus Journey",
          message: `${distanceKm} km by bus can be tiring.`,
          action:
            "Choose a reliable operator, confirm rest stops, and avoid tight arrival schedules.",
        });
      }
    }

    if (estimatedTime) {
      const hours = parseEstimatedHours(estimatedTime);

      if (hours > 10) {
        items.push({
          type: "ROUTE",
          severity: "MEDIUM",
          title: "Long Bus Travel Time",
          message: `Estimated travel time is ${estimatedTime}.`,
          action:
            "Book comfortable seating and keep food, water, and medicines handy.",
        });
      }
    }

    return items;
  }

  // Default road/car/two-wheeler route logic
  if (distanceKm !== null) {
    if (distanceKm > 800) {
      items.push({
        type: "ROUTE",
        severity: "HIGH",
        title: "Very Long Road Route",
        message: `Distance of ${distanceKm} km is too long for a single road stretch.`,
        action:
          "Break the journey with an overnight stop at the halfway point.",
      });
    } else if (distanceKm > 500) {
      items.push({
        type: "ROUTE",
        severity: "MEDIUM",
        title: "Long Distance Road Route",
        message: `${distanceKm} km route will take significant travel time.`,
        action: "Plan a rest stop midway to reduce driver fatigue.",
      });
    }
  }

  if (mode === "TWO_WHEELER" && distanceKm && distanceKm > 300) {
    items.push({
      type: "ROUTE",
      severity: "HIGH",
      title: "Two-Wheeler Risk",
      message: "Two-wheeler not recommended for distances over 300 km.",
      action: "Consider switching to a car or taking a train for safety.",
    });
  }

  if (estimatedTime) {
    const hours = parseEstimatedHours(estimatedTime);

    if (hours > 12) {
      items.push({
        type: "ROUTE",
        severity: "HIGH",
        title: "Journey Exceeds 12 Hours",
        message: `Estimated travel time is ${estimatedTime}.`,
        action:
          "Split into two days. Avoid driving after dark on unfamiliar roads.",
      });
    } else if (hours > 8) {
      items.push({
        type: "ROUTE",
        severity: "MEDIUM",
        title: "Long Travel Day",
        message: `Travel time of ${estimatedTime} is tiring for a single day.`,
        action: "Avoid night driving. Start at dawn and take regular breaks.",
      });
    }
  }

  items.push({
    type: "ROUTE",
    severity: "LOW",
    title: "Early Departure Advised",
    message: `Starting from ${origin} early in the morning is recommended.`,
    action: `Aim to reach ${destination} before sunset for safety and settling time.`,
  });

  return items;
};

const normalizeTransportMode = (transportMode: string | null): string => {
  if (!transportMode) return "CAR";

  return transportMode
    .trim()
    .toUpperCase()
    .replace(/[-\s]+/g, "_");
};

const parseEstimatedHours = (estimatedTime: string): number => {
  const decimalHourMatch = estimatedTime.match(/(\d+(?:\.\d+)?)\s*h/i);
  const wordHourMatch = estimatedTime.match(/(\d+(?:\.\d+)?)\s*hour/i);
  const minMatch = estimatedTime.match(/(\d+)\s*m/i);

  const hours = decimalHourMatch
    ? Number(decimalHourMatch[1])
    : wordHourMatch
      ? Number(wordHourMatch[1])
      : 0;

  const mins = minMatch ? Number(minMatch[1]) : 0;

  return hours + mins / 60;
};

// ─────────────────────────────────────────
// ITINERARY AGENT
// ─────────────────────────────────────────
const runItineraryAgent = (
  itinerary: {
    totalDays: number;
    days: {
      dayNumber: number;
      title: string;
      slots: {
        slot: string;
        placeName: string;
        duration: number | null;
      }[];
    }[];
  } | null,
): AgentRecommendationInput[] => {
  const items: AgentRecommendationInput[] = [];

  if (!itinerary) {
    items.push({
      type: "ITINERARY",
      severity: "LOW",
      title: "No Itinerary Found",
      message: "No itinerary has been created for this route plan.",
      action: "Generate an itinerary to get day-by-day scheduling insights.",
    });
    return items;
  }

  for (const day of itinerary.days) {
    const slotCount = day.slots.length;
    const totalDuration = day.slots.reduce(
      (sum, s) => sum + (s.duration ?? 60),
      0,
    );

    if (slotCount > 5) {
      items.push({
        type: "ITINERARY",
        severity: "HIGH",
        title: `Day ${day.dayNumber} Overloaded`,
        message: `Day ${day.dayNumber} (${day.title}) has ${slotCount} activities planned.`,
        action: "Remove 1–2 activities or move them to an adjacent day.",
      });
    }

    if (totalDuration > 600) {
      items.push({
        type: "ITINERARY",
        severity: "MEDIUM",
        title: `Day ${day.dayNumber} Too Long`,
        message: `Day ${day.dayNumber} has ${Math.round(totalDuration / 60)} hours of activities.`,
        action:
          "Cap daily activities at 8–9 hours for a comfortable experience.",
      });
    }

    const uniqueSlots = new Set(day.slots.map((s) => s.slot)).size;
    if (slotCount >= 3 && uniqueSlots === 1) {
      items.push({
        type: "ITINERARY",
        severity: "MEDIUM",
        title: `Day ${day.dayNumber} Slot Imbalance`,
        message: `All activities on Day ${day.dayNumber} are in the same time slot.`,
        action:
          "Distribute across morning, afternoon, and evening for a balanced day.",
      });
    }

    if (slotCount === 1) {
      items.push({
        type: "ITINERARY",
        severity: "LOW",
        title: `Day ${day.dayNumber} Underplanned`,
        message: `Day ${day.dayNumber} has only 1 activity scheduled.`,
        action: "Add more stops or mark it as a travel/rest day.",
      });
    }
  }

  if (itinerary.totalDays > 7) {
    items.push({
      type: "ITINERARY",
      severity: "LOW",
      title: "Long Trip — Rest Day Needed",
      message: `Your trip is ${itinerary.totalDays} days long.`,
      action: "Build in at least one full rest day per week of travel.",
    });
  }

  return items;
};

// ─────────────────────────────────────────
// MAIN SERVICE
// ─────────────────────────────────────────
export const generateRecommendation = async (
  routePlanId: string,
  userId: string,
): Promise<RecommendationResult> => {
  const routePlan = await prisma.routePlan.findFirst({
    where: {
      id: routePlanId,
      investigation: { userId },
    },
    include: {
      weatherSnapshots: true,
      budgetEstimate: true,
      itinerary: {
        include: {
          days: {
            include: { slots: true },
            orderBy: { dayNumber: "asc" },
          },
        },
      },
    },
  });

  if (!routePlan) {
    throw new AppError("Route plan not found", 404);
  }

  // Run all 4 agents
  const allItems = [
    ...runWeatherAgent(routePlan.weatherSnapshots),
    ...runBudgetAgent(routePlan.budgetEstimate),
    ...runRouteAgent(routePlan),
    ...runItineraryAgent(routePlan.itinerary),
  ];

  // Delete old recommendations and insert fresh ones
  // Atomically replace old recommendations with fresh ones
  await prisma.$transaction([
    prisma.agentRecommendation.deleteMany({
      where: { routePlanId },
    }),

    prisma.agentRecommendation.createMany({
      data: allItems.map((item) => ({
        ...item,
        routePlanId,
      })),
    }),
  ]);

  return {
    total: allItems.length,
    warnings: allItems.filter((i) => i.severity === "HIGH").length,
    items: allItems,
  };
};

export const getRecommendation = async (
  routePlanId: string,
  userId: string,
): Promise<RecommendationResult> => {
  const routePlan = await prisma.routePlan.findFirst({
    where: {
      id: routePlanId,
      investigation: { userId },
    },
  });

  if (!routePlan) {
    throw new AppError("Route plan not found", 404);
  }

  const items = await prisma.agentRecommendation.findMany({
    where: { routePlanId },
    orderBy: { createdAt: "asc" },
  });

  if (items.length === 0) {
    throw new AppError(
      "No recommendations found. Call POST to generate first.",
      404,
    );
  }

  return {
    total: items.length,
    warnings: items.filter((i) => i.severity === "HIGH").length,
    items,
  };
};
