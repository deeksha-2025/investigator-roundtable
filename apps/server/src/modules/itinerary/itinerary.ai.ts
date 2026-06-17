import { SequencedDay } from "./itinerary.sequencer.js";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export interface AIEnrichedDay {
  dayNumber: number;
  title: string;
  summary: string;
  morningNote: string;
  afternoonNote: string;
  eveningNote: string;
  slotNotes: Record<string, string>;
}

export interface AIEnrichedItinerary {
  title: string;
  summary: string;
  days: AIEnrichedDay[];
}

/**
 * Sends the sequenced itinerary to Gemini and gets back
 * enriched titles, summaries, slot notes, and tips.
 */
export async function enrichItineraryWithAI(
  days: SequencedDay[],
  destination: string,
  travelerType: string,
  totalDays: number,
): Promise<AIEnrichedItinerary> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.warn("[itineraryAI] GEMINI_API_KEY not set — using fallback");

    return buildFallbackEnrichment(days, destination);
  }

  const itineraryText = days
    .map((day) => {
      const slotLines = day.slots
        .map(
          (s) =>
            `  [${s.slot}] ${s.placeName} (${s.category}, ~${s.duration}min)`,
        )
        .join("\n");

      return `Day ${day.dayNumber}:\n${slotLines}`;
    })
    .join("\n\n");

  const prompt = `
You are a travel expert creating a detailed itinerary for a ${travelerType
    .toLowerCase()
    .replace(
      "_",
      "-",
    )} traveler visiting ${destination} for ${totalDays} day(s).

Here is the planned itinerary:

${itineraryText}

Return ONLY a valid JSON object (no markdown, no code fences, no explanation) in this exact shape:
{
  "title": "Catchy trip title",
  "summary": "2-3 sentence overview of the whole trip",
  "days": [
    {
      "dayNumber": 1,
      "title": "Short evocative day title",
      "summary": "1-2 sentences describing the day theme",
      "morningNote": "Practical tip or highlight for morning activities",
      "afternoonNote": "Practical tip or highlight for afternoon activities",
      "eveningNote": "Practical tip or highlight for evening activities",
      "slotNotes": {
        "<placeName>": "One-line insider tip for this specific stop"
      }
    }
  ]
}

Rules:
- Keep tips practical, specific, and local (avoid generic advice)
- Flag any must-book-in-advance spots
- Mention best time to visit each place if relevant
- Keep day titles punchy (3-6 words)
`.trim();

  const controller = new AbortController();

  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      signal: controller.signal,

      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],

        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.text();

      console.error("[itineraryAI] Gemini API error:", err);

      return buildFallbackEnrichment(days, destination);
    }

    const data = await response.json();

    const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    const clean = raw.replace(/```json|```/g, "").trim();

    return JSON.parse(clean) as AIEnrichedItinerary;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      console.error("[itineraryAI] Gemini API request timed out");
    } else {
      console.error(
        "[itineraryAI] Failed to fetch or parse Gemini response:",
        err,
      );
    }

    return buildFallbackEnrichment(days, destination);
  } finally {
    clearTimeout(timeoutId);
  }
}

// ── Fallback (no API key or parse failure) ────────────────────
function buildFallbackEnrichment(
  days: SequencedDay[],
  destination: string,
): AIEnrichedItinerary {
  return {
    title: `Your ${destination} Adventure`,

    summary: `A carefully planned trip to ${destination} with the best local experiences.`,

    days: days.map((day) => ({
      dayNumber: day.dayNumber,

      title: `Day ${day.dayNumber} in ${destination}`,

      summary: "Explore the best this destination has to offer.",

      morningNote: "Start early to beat the crowds.",

      afternoonNote: "Take a break and enjoy local food.",

      eveningNote: "Wind down and explore the local scene.",

      slotNotes: Object.fromEntries(day.slots.map((s) => [s.placeName, ""])),
    })),
  };
}
