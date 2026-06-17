"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

type CreateRouteFormProps = {
  investigationId: string;
  onCreated: (createdRouteId?: string) => void | Promise<void>;
};

export function CreateRouteForm({
  investigationId,
  onCreated,
}: CreateRouteFormProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [transportMode, setTransportMode] = useState("car");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/routes", {
        origin: origin.trim(),
        destination: destination.trim(),
        transportMode,
        investigationId,
      });

      const createdRoute = response.data.data ?? response.data;

      setOrigin("");
      setDestination("");
      setTransportMode("car");
      setIsOpen(false);

      await onCreated(createdRoute?.id);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create route");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
      >
        <div>
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-400" />
            <h3 className="text-lg font-semibold">Add Another Route</h3>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Expand this section only when you want to create a new route.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-300">
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>

      {isOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 grid gap-4 md:grid-cols-4"
        >
          <Input
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="Origin"
            required
          />

          <Input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination"
            required
          />

          <select
            value={transportMode}
            onChange={(e) => setTransportMode(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="car">Car</option>
            <option value="flight">Flight</option>
            <option value="train">Train</option>
            <option value="bus">Bus</option>
          </select>

          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Route"}
          </Button>
        </form>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
