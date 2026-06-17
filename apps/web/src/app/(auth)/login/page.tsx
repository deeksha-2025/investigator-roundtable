"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const token = response.data.token ?? response.data.data?.token;

      const user = response.data.user ?? response.data.data?.user;

      if (!token || !user) {
        throw new Error("Invalid response from server");
      }
      setAuth(token, user);

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6">
        <div className="grid w-full gap-10 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10 text-3xl">
              🧭
            </div>

            <h1 className="max-w-xl text-4xl font-bold tracking-tight md:text-5xl">
              Travel Intelligence Hub
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-400">
              Plan weather-aware routes, estimate trip budgets, generate
              itineraries, and get smart travel recommendations from one
              dashboard.
            </p>

            <div className="mt-8 grid gap-3 text-sm text-slate-300">
              <p>✅ Route intelligence with real distance data</p>
              <p>✅ Weather risk analysis for safer travel</p>
              <p>✅ Budget, itinerary, and recommendation agents</p>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <Card className="w-full max-w-md">
              <div className="mb-8 text-center">
                <h2 className="text-2xl font-bold">Welcome back</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Continue planning your next journey
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-400">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-400">
                    Password
                  </label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-400">
                New here?{" "}
                <Link
                  href="/register"
                  className="font-medium text-blue-400 hover:text-blue-300"
                >
                  Create an account
                </Link>
              </p>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
