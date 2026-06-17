import {
  BadgeIndianRupee,
  Car,
  Hotel,
  IndianRupee,
  ReceiptIndianRupee,
  Utensils,
  Users,
  Wallet,
} from "lucide-react";
import { Card } from "../ui/card";

interface BudgetCardProps {
  totalCost: number;
  perPersonCost: number;
  category: string;

  fuelCost?: number | null;
  hotelCost?: number | null;
  foodCost?: number | null;
  miscCost?: number | null;

  groupSize?: number | null;
  durationDays?: number | null;
  updatedAt?: string;
  createdAt?: string;
}

function formatINR(amount?: number | null) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount ?? 0);
}

function formatDate(date?: string) {
  if (!date) return null;

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getCategoryClass(category: string) {
  const value = category.toUpperCase();

  if (value === "HIGH" || value === "ULTRA") {
    return "border-red-500/30 bg-red-500/10 text-red-300";
  }

  if (value === "MEDIUM") {
    return "border-yellow-500/30 bg-yellow-500/10 text-yellow-300";
  }

  return "border-green-500/30 bg-green-500/10 text-green-300";
}

export function BudgetCard({
  totalCost,
  perPersonCost,
  category,
  fuelCost,
  hotelCost,
  foodCost,
  miscCost,
  groupSize,
  durationDays,
  updatedAt,
  createdAt,
}: BudgetCardProps) {
  const lastGenerated = formatDate(updatedAt || createdAt);

  const rows = [
    {
      label: "Fuel / Travel",
      value: fuelCost,
      icon: <Car className="h-4 w-4" />,
    },
    {
      label: "Hotel",
      value: hotelCost,
      icon: <Hotel className="h-4 w-4" />,
    },
    {
      label: "Food",
      value: foodCost,
      icon: <Utensils className="h-4 w-4" />,
    },
    {
      label: "Miscellaneous",
      value: miscCost,
      icon: <ReceiptIndianRupee className="h-4 w-4" />,
    },
  ];

  return (
    <Card>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-blue-400" />
            <h3 className="text-xl font-semibold">Budget Estimate</h3>
          </div>

          {lastGenerated && (
            <p className="mt-2 text-xs text-slate-500">
              Last generated: {lastGenerated}
            </p>
          )}
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getCategoryClass(
            category,
          )}`}
        >
          {category}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <IndianRupee className="h-4 w-4" />
            Total Cost
          </p>

          <p className="mt-3 text-3xl font-bold">{formatINR(totalCost)}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Users className="h-4 w-4" />
            Per Person
          </p>

          <p className="mt-3 text-3xl font-bold">{formatINR(perPersonCost)}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-medium text-slate-300">
            <BadgeIndianRupee className="h-4 w-4" />
            Cost Breakdown
          </p>

          <p className="text-xs text-slate-500">
            {groupSize ? `${groupSize} people` : "Group"} ·{" "}
            {durationDays ? `${durationDays} days` : "Duration"}
          </p>
        </div>

        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3 last:border-b-0 last:pb-0"
            >
              <p className="flex items-center gap-2 text-sm text-slate-400">
                {row.icon}
                {row.label}
              </p>

              <p className="font-semibold">{formatINR(row.value)}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
