import { SlotType, StopCategory } from "@prisma/client";

import {
  CATEGORY_PRIORITY,
  DEFAULT_DURATION,
  MAX_STOPS_PER_DAY,
  MAX_STOPS_PER_SLOT,
  PREFERRED_SLOT,
} from "./itinerary.constants.js";

export interface RawStop {
  placeName: string;
  placeAddress?: string;
  category: StopCategory;
  lat?: number;
  lng?: number;
  duration?: number;
}

export interface SequencedSlot {
  slot: SlotType;
  order: number;
  placeName: string;
  placeAddress?: string;
  category: StopCategory;
  duration: number;
  lat?: number;
  lng?: number;
}

export interface SequencedDay {
  dayNumber: number;
  date?: Date;
  slots: SequencedSlot[];
}

const SLOT_ORDER: Record<SlotType, number> = {
  MORNING: 0,
  AFTERNOON: 1,
  EVENING: 2,
};

export function sequenceItinerary(
  stops: RawStop[],
  totalDays: number,
  startDate?: Date,
): SequencedDay[] {
  const safeTotalDays = Math.max(1, totalDays);

  const days = createEmptyDays(safeTotalDays, startDate);

  const capacity = createCapacityMap(safeTotalDays);

  const sortedStops = [...stops].sort(
    (a, b) => CATEGORY_PRIORITY[a.category] - CATEGORY_PRIORITY[b.category],
  );

  const transportStops = sortedStops.filter(
    (stop) => stop.category === "TRANSPORT",
  );

  const accommodationStops = sortedStops.filter(
    (stop) => stop.category === "ACCOMMODATION",
  );

  const activityStops = sortedStops.filter(
    (stop) =>
      stop.category !== "TRANSPORT" && stop.category !== "ACCOMMODATION",
  );

  /**
   * Travel logic:
   * - Departure / transport starts on Day 1.
   * - Arrival / accommodation comes on Day 1 evening.
   * - Actual exploration starts from Day 2 when possible.
   */

  transportStops.forEach((stop, index) => {
    addStopToDay({
      stop,
      days,
      capacity,
      dayIndex: 0,
      forcedSlot: index === 0 ? "MORNING" : undefined,
    });
  });

  accommodationStops.forEach((stop) => {
    addStopToDay({
      stop,
      days,
      capacity,
      dayIndex: 0,
      forcedSlot: "EVENING",
    });
  });

  activityStops.forEach((stop) => {
    const dayIndex = findBestDayForActivity(days, capacity, safeTotalDays);

    addStopToDay({
      stop,
      days,
      capacity,
      dayIndex,
    });
  });

  fillEmptyDays(days, capacity);

  days.forEach((day) => {
    day.slots.sort((a, b) =>
      SLOT_ORDER[a.slot] !== SLOT_ORDER[b.slot]
        ? SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]
        : a.order - b.order,
    );
  });

  return days;
}

function createEmptyDays(totalDays: number, startDate?: Date): SequencedDay[] {
  return Array.from({ length: totalDays }, (_, index) => ({
    dayNumber: index + 1,
    date: startDate ? addDays(startDate, index) : undefined,
    slots: [],
  }));
}

function createCapacityMap(
  totalDays: number,
): Record<number, Record<SlotType, number>> {
  const capacity: Record<number, Record<SlotType, number>> = {};

  for (let dayIndex = 0; dayIndex < totalDays; dayIndex++) {
    capacity[dayIndex] = {
      MORNING: 0,
      AFTERNOON: 0,
      EVENING: 0,
    };
  }

  return capacity;
}

function findBestDayForActivity(
  days: SequencedDay[],
  capacity: Record<number, Record<SlotType, number>>,
  totalDays: number,
) {
  const startDayIndex = totalDays > 1 ? 1 : 0;

  let bestDayIndex = startDayIndex;
  let bestScore = Number.MAX_SAFE_INTEGER;

  for (let dayIndex = startDayIndex; dayIndex < totalDays; dayIndex++) {
    const day = days[dayIndex];

    const totalSlots =
      capacity[dayIndex].MORNING +
      capacity[dayIndex].AFTERNOON +
      capacity[dayIndex].EVENING;

    const slotImbalance =
      Math.max(
        capacity[dayIndex].MORNING,
        capacity[dayIndex].AFTERNOON,
        capacity[dayIndex].EVENING,
      ) -
      Math.min(
        capacity[dayIndex].MORNING,
        capacity[dayIndex].AFTERNOON,
        capacity[dayIndex].EVENING,
      );

    const overloadPenalty = day.slots.length >= MAX_STOPS_PER_DAY ? 100 : 0;

    const score = totalSlots * 10 + slotImbalance * 5 + overloadPenalty;

    if (score < bestScore) {
      bestScore = score;
      bestDayIndex = dayIndex;
    }
  }

  return bestDayIndex;
}

function addStopToDay({
  stop,
  days,
  capacity,
  dayIndex,
  forcedSlot,
}: {
  stop: RawStop;
  days: SequencedDay[];
  capacity: Record<number, Record<SlotType, number>>;
  dayIndex: number;
  forcedSlot?: SlotType;
}) {
  const safeDayIndex = Math.min(Math.max(dayIndex, 0), days.length - 1);

  const day = days[safeDayIndex];

  const chosenSlot =
    forcedSlot ?? chooseSlotForStop(stop, capacity[safeDayIndex]);

  capacity[safeDayIndex][chosenSlot]++;

  const order = capacity[safeDayIndex][chosenSlot];

  day.slots.push({
    slot: chosenSlot,
    order,
    placeName: stop.placeName,
    placeAddress: stop.placeAddress,
    category: stop.category,
    duration: stop.duration ?? DEFAULT_DURATION[stop.category] ?? 60,
    lat: stop.lat,
    lng: stop.lng,
  });
}

function chooseSlotForStop(
  stop: RawStop,
  dayCapacity: Record<SlotType, number>,
): SlotType {
  const allSlots: SlotType[] = ["MORNING", "AFTERNOON", "EVENING"];

  const preferredSlots = PREFERRED_SLOT[stop.category] ?? allSlots;

  // First, try the category-preferred slots.
  for (const preferredSlot of preferredSlots) {
    if (dayCapacity[preferredSlot] < MAX_STOPS_PER_SLOT) {
      return preferredSlot;
    }
  }

  // Next, try any other slot that still has capacity.
  for (const slot of allSlots) {
    if (dayCapacity[slot] < MAX_STOPS_PER_SLOT) {
      return slot;
    }
  }

  // Last resort: all slots are full, so use the least loaded one.
  return allSlots.reduce((leastLoaded, current) =>
    dayCapacity[leastLoaded] <= dayCapacity[current] ? leastLoaded : current,
  );
}

function fillEmptyDays(
  days: SequencedDay[],
  capacity: Record<number, Record<SlotType, number>>,
) {
  for (const day of days) {
    const dayIndex = day.dayNumber - 1;

    const usedSlots = new Set(day.slots.map((slot) => slot.slot));

    if (!usedSlots.has("MORNING")) {
      addStopToDay({
        stop: {
          placeName: `Local Exploration Day ${day.dayNumber}`,
          category: "SIGHTSEEING",
          duration: 120,
        },
        days,
        capacity,
        dayIndex,
        forcedSlot: "MORNING",
      });
    }

    if (!usedSlots.has("AFTERNOON")) {
      addStopToDay({
        stop: {
          placeName: `Food and Culture Walk Day ${day.dayNumber}`,
          category: "FOOD",
          duration: 90,
        },
        days,
        capacity,
        dayIndex,
        forcedSlot: "AFTERNOON",
      });
    }

    if (!usedSlots.has("EVENING")) {
      addStopToDay({
        stop: {
          placeName: `Rest and Flexible Time Day ${day.dayNumber}`,
          category: "REST",
          duration: 60,
        },
        days,
        capacity,
        dayIndex,
        forcedSlot: "EVENING",
      });
    }
  }
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);

  result.setDate(result.getDate() + days);

  return result;
}
