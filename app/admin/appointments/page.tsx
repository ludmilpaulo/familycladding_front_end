"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI, adminEndpoints } from "@/lib/adminAPI";

type Appointment = {
  id: number;
  client_email?: string;
  client_name?: string;
  preferred_date: string;
  preferred_time?: string | null;
  service_interest: string;
  notes: string;
  status: string;
  response_note: string;
};

export default function AdminAppointmentsPage() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [status, setStatus] = useState("confirmed");
  const [responseNote, setResponseNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setItems((await adminAPI.getAll(adminEndpoints.clientAppointments)) as Appointment[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (item: Appointment) => {
    setEditing(item);
    setStatus(item.status || "confirmed");
    setResponseNote(item.response_note || "");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      setSaving(true);
      setError(null);
      await adminAPI.patch(adminEndpoints.clientAppointments, editing.id, {
        status,
        response_note: responseNote,
      });
      setSuccess("Appointment updated");
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Client portal</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Appointments</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Confirm, reschedule notes, or cancel client booking requests.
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

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-black/5 animate-pulse rounded-sm" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--text-secondary)]">
              No appointment requests yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {items.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-brand-ink">
                      {item.preferred_date}
                      {item.preferred_time ? ` · ${String(item.preferred_time).slice(0, 5)}` : ""}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {item.client_name || item.client_email} · {item.status}
                    </p>
                    {item.service_interest && (
                      <p className="text-sm text-brand-ink mt-1">{item.service_interest}</p>
                    )}
                    {item.notes && (
                      <p className="text-sm text-[var(--text-secondary)] mt-1">{item.notes}</p>
                    )}
                  </div>
                  <button type="button" className="admin-btn-ghost" onClick={() => openEdit(item)}>
                    Update
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={save} className="admin-card w-full max-w-lg p-6 space-y-4">
            <h2 className="font-display text-2xl text-brand-ink">Update appointment</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {editing.client_name || editing.client_email} · {editing.preferred_date}
            </p>
            <div>
              <label className="admin-label">Status</label>
              <select className="admin-input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Response note</label>
              <textarea
                className="admin-input min-h-[100px]"
                value={responseNote}
                onChange={(e) => setResponseNote(e.target.value)}
                placeholder="Confirmed for 10:00, please bring site access codes…"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="admin-btn-primary">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
