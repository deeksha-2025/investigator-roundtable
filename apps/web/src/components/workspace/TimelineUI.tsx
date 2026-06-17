import { CalendarDays, CircleDot, Clock, MapPin, Sparkles } from "lucide-react";
import { Card } from "../ui/card";
import type { ItineraryDay } from "@/types/workspace";

interface TimelineUIProps {
  days: ItineraryDay[];
  updatedAt?: string;
  createdAt?: string;
}

function formatDate(date?: string | null) {
  if (!date) return null;

  return new Date(date).toLocaleDateString("en-IN", {
    dateStyle: "medium",
  });
}

function formatDateTime(date?: string) {
  if (!date) return null;

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatSlot(slot: string) {
  return slot
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function TimelineUI({ days, updatedAt, createdAt }: TimelineUIProps) {
  const lastGenerated = formatDateTime(updatedAt || createdAt);

  return (
    <Card>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold">Itinerary Timeline</h3>
          </div>

          {lastGenerated && (
            <p className="mt-2 text-xs text-slate-500">
              Last generated: {lastGenerated}
            </p>
          )}
        </div>

        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          {days.length} Days
        </span>
      </div>

      {days.length === 0 ? (
        <p className="text-sm text-slate-400">
          No itinerary days generated yet.
        </p>
      ) : (
        <div className="space-y-5">
          {days.map((day, index) => (
            <div key={day.id || day.dayNumber} className="relative pl-8">
              {index !== days.length - 1 && (
                <div className="absolute left-[9px] top-7 h-full w-px bg-slate-800" />
              )}

              <CircleDot className="absolute left-0 top-1 h-5 w-5 text-blue-400" />

              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-blue-400">
                      Day {day.dayNumber}
                    </p>

                    <p className="mt-1 text-lg font-semibold">{day.title}</p>
                  </div>

                  {day.date && (
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
                      {formatDate(day.date)}
                    </span>
                  )}
                </div>

                {day.summary && (
                  <p className="mb-4 text-sm leading-6 text-slate-400">
                    {day.summary}
                  </p>
                )}

                {day.slots && day.slots.length > 0 ? (
                  <div className="space-y-3">
                    {day.slots
                      .slice()
                      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                      .map((slot) => (
                        <div
                          key={slot.id || `${slot.slot}-${slot.placeName}`}
                          className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <p className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                              <Sparkles className="h-4 w-4 text-blue-400" />
                              {formatSlot(slot.slot)}
                            </p>

                            {slot.duration && (
                              <span className="flex items-center gap-1 text-xs text-slate-500">
                                <Clock className="h-3 w-3" />
                                {slot.duration} min
                              </span>
                            )}
                          </div>

                          <p className="font-medium">{slot.placeName}</p>

                          {slot.placeAddress && (
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3" />
                              {slot.placeAddress}
                            </p>
                          )}

                          {slot.category && (
                            <span className="mt-2 inline-flex rounded-full bg-blue-500/10 px-2 py-1 text-xs text-blue-300">
                              {slot.category}
                            </span>
                          )}
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-3 text-sm text-slate-500">
                    No detailed activities added for this day yet.
                  </div>
                )}

                <div className="mt-4 grid gap-3 text-xs text-slate-500 sm:grid-cols-3">
                  {day.morningNote && <p>Morning: {day.morningNote}</p>}
                  {day.afternoonNote && <p>Afternoon: {day.afternoonNote}</p>}
                  {day.eveningNote && <p>Evening: {day.eveningNote}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
