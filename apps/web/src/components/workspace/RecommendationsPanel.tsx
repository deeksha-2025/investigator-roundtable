"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { Card } from "../ui/card";

interface Recommendation {
  title: string;
  message: string;
  severity: string;
}

interface RecommendationCardProps {
  recommendations: Recommendation[];
}

function getSeverityStyles(severity: string) {
  const level = severity.toUpperCase();

  if (level === "HIGH") {
    return {
      icon: <AlertTriangle className="h-4 w-4 text-red-300" />,
      badge: "border-red-500/30 bg-red-500/10 text-red-300",
    };
  }

  if (level === "MEDIUM") {
    return {
      icon: <Info className="h-4 w-4 text-yellow-300" />,
      badge: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
    };
  }

  return {
    icon: <CheckCircle2 className="h-4 w-4 text-green-300" />,
    badge: "border-green-500/30 bg-green-500/10 text-green-300",
  };
}

export function RecommendationCard({
  recommendations,
}: RecommendationCardProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Card>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-400" />
          <h3 className="text-xl font-semibold">Smart Recommendations</h3>
        </div>

        <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          {recommendations.length} insights
        </span>
      </div>

      <div className="space-y-3">
        {recommendations.map((recommendation, index) => {
          const severity = getSeverityStyles(recommendation.severity);
          const isOpen = openIndex === index;

          return (
            <div
              key={`${recommendation.title}-${index}`}
              className="rounded-2xl border border-slate-800 bg-slate-900/60"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left outline-none"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">{severity.icon}</div>

                  <div>
                    <h4 className="font-semibold">{recommendation.title}</h4>

                    {!isOpen && (
                      <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                        {recommendation.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${severity.badge}`}
                  >
                    {recommendation.severity.toUpperCase()}
                  </span>

                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-slate-800 px-4 pb-4 pt-3">
                  <p className="text-sm leading-6 text-slate-400">
                    {recommendation.message}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
