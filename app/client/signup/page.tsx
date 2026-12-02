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

export default function ClientSignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    password: "",
  });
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
        setError(err instanceof Error ? err.message : "Google sign-up failed");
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
      const { destination } = await clientAPI.register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        password: form.password,
      });
      router.push(destination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black relative flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,162,39,0.22),transparent_40%)]" />
      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-6">
          <p className="text-[10px] uppercase tracking-[0.2em] text-brand-gold">Family Cladding</p>
          <h1 className="font-display text-3xl text-white mt-2">Create client account</h1>
          <p className="text-sm text-white/65 mt-2">Access project progress, invoices, and bookings.</p>
        </div>

        <form onSubmit={onSubmit} className="admin-card p-6 sm:p-8 space-y-4">
          {error && (
            <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}
          <div>
            <label className="admin-label">Full name</label>
            <input
              className="admin-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="admin-label">Email</label>
            <input
              type="email"
              className="admin-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              autoComplete="email"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="admin-label">Phone</label>
              <input
                className="admin-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="admin-label">Company</label>
              <input
                className="admin-input"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="admin-label">Password</label>
            <input
              type="password"
              className="admin-input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <button type="submit" disabled={loading} className="admin-btn-primary w-full justify-center">
            {loading ? "Creating…" : "Create account"}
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
            Already registered?{" "}
            <Link href="/client/login" className="text-brand-gold-deep font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
