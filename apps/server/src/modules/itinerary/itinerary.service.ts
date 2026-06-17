import { SlotType, StopCategory } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";

import { RawStop, sequenceItinerary } from "./itinerary.sequencer.js";

import { enrichItineraryWithAI } from "./itinerary.ai.js";

export interface GenerateItineraryInput {
  routePlanId: string;
  destination: string;
  totalDays: number;
  travelerType: string;
  startDate?: Date;
  stops: RawStop[];
}

export async function generateItinerary(input: GenerateItineraryInput) {
  const {
    routePlanId,
    destination,
    totalDays,
    travelerType,
    startDate,
    stops,
  } = input;

  const routePlan = await prisma.routePlan.findUnique({
    where: {
      id: routePlanId,
    },
  });

  if (!routePlan) {
    throw new Error("Route plan not found");
  }

  const sequencedDays = sequenceItinerary(stops, totalDays, startDate);

  const enriched = await enrichItineraryWithAI(
    sequencedDays,
    destination,
    travelerType,
    totalDays,
  );

  await prisma.$transaction(async (tx) => {
    const itinerary = await tx.itinerary.upsert({
      where: {
        routePlanId,
      },
      update: {
        title: enriched.title,
        summary: enriched.summary,
        totalDays,
        startDate,
        endDate: startDate ? addDays(startDate, totalDays - 1) : undefined,
      },
      create: {
        routePlanId,
        title: enriched.title,
        summary: enriched.summary,
        totalDays,
        startDate,
        endDate: startDate ? addDays(startDate, totalDays - 1) : undefined,
      },
    });

    await tx.itineraryDay.deleteMany({
      where: {
        itineraryId: itinerary.id,
      },
    });

    for (const sDay of sequencedDays) {
      const aiDay = enriched.days.find(
        (day) => day.dayNumber === sDay.dayNumber,
      );

      const day = await tx.itineraryDay.create({
        data: {
          itineraryId: itinerary.id,

          dayNumber: sDay.dayNumber,

          date: sDay.date,

          title: aiDay?.title ?? `Day ${sDay.dayNumber}`,

          summary: aiDay?.summary ?? null,

          morningNote: aiDay?.morningNote ?? null,

          afternoonNote: aiDay?.afternoonNote ?? null,

          eveningNote: aiDay?.eveningNote ?? null,
        },
      });

      await tx.itinerarySlot.createMany({
        data: sDay.slots.map((slot) => ({
          dayId: day.id,

          slot: slot.slot as SlotType,

          order: slot.order,

          placeName: slot.placeName,

          placeAddress: slot.placeAddress ?? null,

          category: slot.category as StopCategory,

          duration: slot.duration,

          notes: aiDay?.slotNotes?.[slot.placeName] ?? null,

          lat: slot.lat ?? null,

          lng: slot.lng ?? null,
        })),
      });
    }
  });

  return getItinerary(routePlanId);
}

export async function getItinerary(routePlanId: string) {
  return prisma.itinerary.findUnique({
    where: {
      routePlanId,
    },
    include: {
      days: {
        orderBy: {
          dayNumber: "asc",
        },
        include: {
          slots: {
            orderBy: [
              {
                slot: "asc",
              },
              {
                order: "asc",
              },
            ],
          },
        },
      },
    },
  });
}

export async function deleteItinerary(routePlanId: string) {
  return prisma.itinerary.delete({
    where: {
      routePlanId,
    },
  });
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);

  d.setDate(d.getDate() + days);

  return d;
}
