"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import {
  clientAPI,
  getClientToken,
  getClientUser,
  isAdminUser,
  promoteClientSessionToAdmin,
} from "@/lib/clientAPI";

export default function ClientLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("admin_token")) {
      router.replace("/admin");
      return;
    }
    if (getClientToken()) {
      if (isAdminUser(getClientUser()) && promoteClientSessionToAdmin()) {
        router.replace("/admin");
        return;
      }
      router.replace("/client");
    }
  }, [router]);

  const onGoogle = useCallback(
    async (idToken: string) => {
      try {
        setLoading(true);
        setError(null);
        const { destination } = await clientAPI.googleLogin(idToken);
        router.push(destination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Google sign-in failed");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const { destination } = await clientAPI.login(email.trim(), password);
      router.push(destination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black relative flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.22),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(201,162,39,0.12),transparent_35%)]" />
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-gold">Family Cladding</p>
          <h1 className="font-display text-3xl text-white mt-2">Client login</h1>
          <p className="text-sm text-white/65 mt-2">Track projects, invoices, and appointments.</p>
        </div>

        <form onSubmit={onSubmit} className="admin-card p-6 sm:p-8 space-y-4">
          {error && (
            <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}
          <div>
            <label className="admin-label">Email</label>
            <input
              type="email"
              required
              className="admin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="admin-label">Password</label>
            <input
              type="password"
              required
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <button type="submit" disabled={loading} className="admin-btn-primary w-full justify-center">
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border-soft)]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wide">
              <span className="bg-white px-3 text-[var(--text-secondary)]">or</span>
            </div>
          </div>

          <GoogleSignInButton onCredential={onGoogle} disabled={loading} />

          <p className="text-sm text-center text-[var(--text-secondary)]">
            New client?{" "}
            <Link href="/client/signup" className="text-brand-gold-deep font-semibold hover:underline">
              Create an account
            </Link>
          </p>
          <p className="text-center">
            <Link href="/" className="text-xs text-[var(--text-secondary)] hover:text-brand-ink">
              ← Back to website
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
