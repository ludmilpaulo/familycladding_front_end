"use client";

import React, { useEffect, useState } from "react";
import ClientLayout from "@/components/ClientLayout";
import { ClientAppointment, clientAPI } from "@/lib/clientAPI";

export default function ClientAppointmentsPage() {
  const [items, setItems] = useState<ClientAppointment[]>([]);
  const [form, setForm] = useState({
    preferred_date: "",
    preferred_time: "",
    service_interest: "",
    notes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setItems(await clientAPI.appointments());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      await clientAPI.createAppointment({
        preferred_date: form.preferred_date,
        preferred_time: form.preferred_time || undefined,
        service_interest: form.service_interest.trim(),
        notes: form.notes.trim(),
      });
      setForm({ preferred_date: "", preferred_time: "", service_interest: "", notes: "" });
      setSuccess("Appointment requested. We will confirm shortly.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to book");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ClientLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Scheduling</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Appointments</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Request a site visit or studio consultation.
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

        <form onSubmit={submit} className="admin-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl text-brand-ink">Book appointment</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="admin-label">Preferred date *</label>
              <input
                type="date"
                required
                className="admin-input"
                value={form.preferred_date}
                onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
              />
            </div>
            <div>
              <label className="admin-label">Preferred time</label>
              <input
                type="time"
                className="admin-input"
                value={form.preferred_time}
                onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="admin-label">Service interest</label>
            <input
              className="admin-input"
              placeholder="Stone cladding, gabions, site visit…"
              value={form.service_interest}
              onChange={(e) => setForm({ ...form, service_interest: e.target.value })}
            />
          </div>
          <div>
            <label className="admin-label">Notes</label>
            <textarea
              className="admin-input min-h-[100px]"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Address, access notes, preferred contact…"
            />
          </div>
          <button type="submit" disabled={saving} className="admin-btn-primary">
            {saving ? "Booking…" : "Request appointment"}
          </button>
        </form>

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-14 bg-black/5 animate-pulse rounded-sm" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
              No appointments yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {items.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-brand-ink">
                      {item.preferred_date}
                      {item.preferred_time ? ` · ${String(item.preferred_time).slice(0, 5)}` : ""}
                    </p>
                    <span className="text-xs uppercase tracking-wide text-brand-gold-deep">
                      {item.status}
                    </span>
                  </div>
                  {item.service_interest && (
                    <p className="text-sm text-brand-ink">{item.service_interest}</p>
                  )}
                  {item.notes && (
                    <p className="text-sm text-[var(--text-secondary)]">{item.notes}</p>
                  )}
                  {item.response_note && (
                    <div className="rounded-sm bg-[var(--surface)] border border-[var(--border-soft)] p-3 text-sm">
                      <p className="text-xs uppercase tracking-wide text-brand-gold-deep mb-1">
                        Studio note
                      </p>
                      <p>{item.response_note}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ClientLayout>
  );
}
