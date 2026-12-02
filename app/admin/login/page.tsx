"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { baseAPI } from "@/lib/config";

const AdminLogin: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${baseAPI}/auth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error("Invalid username or password");
      }

      const data = await response.json();
      localStorage.setItem("admin_token", data.access);
      if (data.refresh) localStorage.setItem("admin_refresh", data.refresh);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black relative overflow-hidden flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.22),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(201,162,39,0.12),transparent_35%)]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <p className="eyebrow">Family Cladding</p>
          <div className="gold-rule mx-auto mt-3 mb-4" />
          <h1 className="font-display text-4xl text-white tracking-tight">Admin sign in</h1>
          <p className="mt-3 text-white/65 text-sm">
            Manage invoices, projects, services, and site content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="admin-card p-6 sm:p-8 space-y-5">
          <div>
            <label htmlFor="username" className="admin-label">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              className="admin-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="password" className="admin-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="admin-btn-primary w-full">
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <div className="text-center">
            <Link href="/" className="text-sm text-[var(--text-secondary)] hover:text-brand-gold-deep">
              Back to website
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
