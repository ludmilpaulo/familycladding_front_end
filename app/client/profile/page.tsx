"use client";

import React, { useEffect, useState } from "react";
import ClientLayout from "@/components/ClientLayout";
import { ClientProfile, clientAPI } from "@/lib/clientAPI";

export default function ClientProfilePage() {
  const [form, setForm] = useState({ name: "", phone: "", company: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    clientAPI
      .me()
      .then((profile: ClientProfile) => {
        setForm({
          name: profile.name || "",
          phone: profile.phone || "",
          company: profile.company || "",
          email: profile.email || "",
        });
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      const updated = await clientAPI.updateMe({
        name: form.name.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
      });
      setForm({
        name: updated.name || "",
        phone: updated.phone || "",
        company: updated.company || "",
        email: updated.email || form.email,
      });
      setSuccess("Profile updated");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ClientLayout>
      <div className="space-y-6 max-w-xl">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Account</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Profile</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Keep your contact details current for invoices and site visits.
          </p>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        {loading ? (
          <div className="h-64 rounded-sm bg-black/5 animate-pulse" />
        ) : (
          <form onSubmit={submit} className="admin-card p-5 sm:p-6 space-y-4">
            <div>
              <label className="admin-label">Email</label>
              <input className="admin-input" value={form.email} disabled />
            </div>
            <div>
              <label className="admin-label">Full name</label>
              <input
                className="admin-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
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
            <button type="submit" disabled={saving} className="admin-btn-primary">
              {saving ? "Saving…" : "Save profile"}
            </button>
          </form>
        )}
      </div>
    </ClientLayout>
  );
}
