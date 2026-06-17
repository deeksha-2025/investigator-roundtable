"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  MapPin,
  CloudSun,
  Wallet,
  Route,
  X,
  CalendarDays,
  ArrowRight,
  FolderKanban,
  Loader2,
  Layers,
  Trash2,
} from "lucide-react";

import { api } from "@/lib/api";
import type { DashboardSummary } from "@/services/dashboard.service";

type Investigation = {
  id: string;
  title: string;
  origin?: string | null;
  destination?: string | null;
  status?: string | null;
  createdAt?: string | null;

  routeCount?: number;

  _count?: {
    routes?: number;
    routePlans?: number;
  };

  routes?: {
    id: string;
    origin: string;
    destination: string;
    transportMode?: string | null;
  }[];

  routePlans?: {
    id: string;
    origin: string;
    destination: string;
    transportMode?: string | null;
  }[];
};

export default function DashboardPage() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [investigations, setInvestigations] = useState<Investigation[]>([]);

  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [deletingWorkspaceId, setDeletingWorkspaceId] = useState<string | null>(
    null,
  );

  const [workspaceError, setWorkspaceError] = useState("");
  const [summaryError, setSummaryError] = useState("");

  const [summary, setSummary] = useState<DashboardSummary>({
    activeRoutes: 0,
    weatherChecks: 0,
    budgetPlans: 0,
  });

  const [formData, setFormData] = useState({
    title: "",
    origin: "",
    destination: "",
  });

  useEffect(() => {
    async function initializeDashboard() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        // Verify that the saved token is still valid
        await api.get("/users/profile");

        await Promise.all([fetchSummary(), fetchInvestigations()]);

        setCheckingAuth(false);
      } catch (error) {
        console.error("Authentication check failed:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        router.replace("/login");
      }
    }

    void initializeDashboard();
  }, [router]);

  async function fetchSummary() {
    try {
      setSummaryError("");

      const response = await api.get("/dashboard/summary");
      const data = response.data.data;

      setSummary({
        activeRoutes: data.activeRoutes ?? 0,
        weatherChecks: data.weatherChecks ?? 0,
        budgetPlans: data.budgetPlans ?? 0,
      });
    } catch (err: any) {
      console.error("Dashboard summary error:", err);
      setSummaryError(
        err.response?.data?.message || "Failed to load dashboard summary",
      );
    }
  }

  async function fetchInvestigations() {
    try {
      setLoadingWorkspaces(true);
      setWorkspaceError("");

      const response = await api.get("/investigations");

      const payload = response.data.data ?? response.data;

      const workspaceList = Array.isArray(payload)
        ? payload
        : (payload.investigations ?? []);

      setInvestigations(workspaceList);
    } catch (err: any) {
      console.error("Investigations error:", err);

      setWorkspaceError(
        err.response?.data?.message || "Failed to load workspaces",
      );

      setInvestigations([]);
    } finally {
      setLoadingWorkspaces(false);
    }
  }

  async function handleCreateWorkspace(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedTitle = formData.title.trim();
    const trimmedOrigin = formData.origin.trim();
    const trimmedDestination = formData.destination.trim();

    if (!trimmedTitle || !trimmedOrigin || !trimmedDestination) {
      setWorkspaceError("All fields are required.");
      return;
    }

    try {
      setCreating(true);
      setWorkspaceError("");

      const response = await api.post("/investigations", {
        title: trimmedTitle,
        origin: trimmedOrigin,
        destination: trimmedDestination,
      });

      const newWorkspace = response.data.data ?? response.data;

      setInvestigations((prev) => [newWorkspace, ...prev]);

      setFormData({
        title: "",
        origin: "",
        destination: "",
      });

      setIsModalOpen(false);

      await fetchSummary();
    } catch (err: any) {
      console.error("Create workspace error:", err);

      setWorkspaceError(
        err.response?.data?.message || "Failed to create workspace",
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteWorkspace(id: string) {
    try {
      setWorkspaceError("");
      setDeletingWorkspaceId(id);

      await api.delete(`/investigations/${id}`);

      setInvestigations((prev) => prev.filter((item) => item.id !== id));

      setDeleteConfirmId(null);

      await fetchSummary();
    } catch (err: any) {
      console.error("Delete workspace error:", err);

      setWorkspaceError(
        err.response?.data?.message || "Failed to delete workspace",
      );
    } finally {
      setDeletingWorkspaceId(null);
    }
  }

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#020617] text-white">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-500" />

          <p className="mt-4 text-sm text-slate-400">
            Verifying your session...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        <header className="mb-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-400">
              Travel Intelligence Dashboard
            </p>

            <h1 className="text-4xl font-bold md:text-5xl">Dashboard</h1>

            <p className="mt-3 max-w-2xl text-slate-400">
              Manage travel workspaces, track route intelligence, and generate
              weather, budget, itinerary, and recommendation reports.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500 sm:w-fit"
          >
            <Plus size={20} />
            New Workspace
          </button>
        </header>

        <section className="mb-10 grid gap-5 md:grid-cols-3">
          <StatsCard
            icon={<Route />}
            title="Total Routes"
            value={String(summary.activeRoutes).padStart(2, "0")}
            subtitle="Route plans created"
          />

          <StatsCard
            icon={<CloudSun />}
            title="Weather Reports"
            value={String(summary.weatherChecks).padStart(2, "0")}
            subtitle="Weather snapshots saved"
          />

          <StatsCard
            icon={<Wallet />}
            title="Budget Estimates"
            value={String(summary.budgetPlans).padStart(2, "0")}
            subtitle="Trip budgets generated"
          />
        </section>

        {summaryError && (
          <p className="mb-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {summaryError}
          </p>
        )}

        {workspaceError && (
          <p className="mb-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {workspaceError}
          </p>
        )}

        <section>
          <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold">Recent Workspaces</h2>
              <p className="mt-1 text-sm text-slate-400">
                Open a workspace to manage routes and generated travel
                intelligence.
              </p>
            </div>

            <p className="text-sm text-slate-400">
              {investigations.length} workspace
              {investigations.length === 1 ? "" : "s"}
            </p>
          </div>

          {loadingWorkspaces ? (
            <WorkspaceSkeletonGrid />
          ) : investigations.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/60 p-8 text-center sm:p-10">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
                <FolderKanban size={26} />
              </div>

              <h3 className="text-xl font-bold">No workspaces yet</h3>

              <p className="mt-2 text-slate-400">
                Create your first travel workspace to start planning.
              </p>

              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
              >
                <Plus size={18} />
                Create Workspace
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {investigations.map((item) => (
                <WorkspaceCard
                  key={item.id}
                  item={item}
                  onDelete={setDeleteConfirmId}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {deleteConfirmId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingWorkspaceId) {
              setDeleteConfirmId(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-workspace-title"
            aria-describedby="delete-workspace-description"
            className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#020617] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="delete-workspace-title" className="text-2xl font-bold">
                  Delete Workspace?
                </h2>

                <p
                  id="delete-workspace-description"
                  className="mt-2 text-sm leading-6 text-slate-400"
                >
                  Are you sure you want to delete this workspace? This action
                  cannot be undone.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                disabled={Boolean(deletingWorkspaceId)}
                aria-label="Close delete confirmation"
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                disabled={Boolean(deletingWorkspaceId)}
                className="rounded-2xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDeleteWorkspace(deleteConfirmId)}
                disabled={deletingWorkspaceId === deleteConfirmId}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingWorkspaceId === deleteConfirmId ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Workspace
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-[#020617] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Create Workspace</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Add a new route planning workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCreateWorkspace} className="space-y-5">
              <input
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Workspace title"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />

              <input
                required
                value={formData.origin}
                onChange={(e) =>
                  setFormData({ ...formData, origin: e.target.value })
                }
                placeholder="Origin"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />

              <input
                required
                value={formData.destination}
                onChange={(e) =>
                  setFormData({ ...formData, destination: e.target.value })
                }
                placeholder="Destination"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
              />

              <button
                type="submit"
                disabled={creating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 font-semibold hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                {creating ? "Creating..." : "Create Workspace"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function WorkspaceCard({
  item,
  onDelete,
}: {
  item: Investigation;
  onDelete: (id: string) => void;
}) {
  const routeCount =
    item.routeCount ??
    item._count?.routes ??
    item._count?.routePlans ??
    item.routes?.length ??
    item.routePlans?.length ??
    0;

  const primaryRoute = item.routePlans?.[0] ?? item.routes?.[0];

  const origin = primaryRoute?.origin ?? item.origin ?? "No route created";

  const destination =
    primaryRoute?.destination ?? item.destination ?? "Create route first";

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5 transition hover:border-blue-500 hover:bg-slate-900 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">{item.title}</h3>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
            <CalendarDays size={16} />
            {item.createdAt
              ? new Date(item.createdAt).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })
              : "Recently created"}
          </p>
        </div>

        <span className="w-fit rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
          {item.status || "Planning"}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
        <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
          <MapPin size={16} />
          Primary Route
        </p>

        <p className="break-words text-lg font-semibold text-slate-100">
          {origin} <span className="text-blue-400">→</span> {destination}
        </p>
        {primaryRoute?.transportMode && (
          <p className="mt-2 text-sm text-slate-500">
            Mode: {primaryRoute.transportMode}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-slate-400">
          <Layers size={16} />
          Routes
        </span>

        <span className="font-semibold text-slate-200">{routeCount}</span>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={`/dashboard/investigations/${item.id}`}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          View details
          <ArrowRight size={16} />
        </Link>

        <button
          type="button"
          onClick={() => onDelete(item.id)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  );
}

function WorkspaceSkeletonGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-3xl border border-slate-800 bg-slate-950/70 p-6"
        >
          <div className="mb-5 flex items-start justify-between">
            <div>
              <div className="h-6 w-48 rounded bg-slate-800" />
              <div className="mt-3 h-4 w-32 rounded bg-slate-800" />
            </div>

            <div className="h-6 w-20 rounded-full bg-slate-800" />
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
            <div className="h-4 w-28 rounded bg-slate-800" />
            <div className="mt-4 h-6 w-full rounded bg-slate-800" />
          </div>

          <div className="mt-4 h-12 rounded-2xl bg-slate-900" />
        </div>
      ))}
    </div>
  );
}

function StatsCard({
  icon,
  title,
  value,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6 transition hover:border-blue-500/60">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
        {icon}
      </div>

      <p className="text-slate-400">{title}</p>
      <h3 className="mt-2 text-4xl font-bold">{value}</h3>
      <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
