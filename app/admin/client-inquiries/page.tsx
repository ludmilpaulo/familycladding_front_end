"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI, adminEndpoints } from "@/lib/adminAPI";

type Inquiry = {
  id: number;
  client_email?: string;
  client_name?: string;
  subject: string;
  message: string;
  status: string;
  admin_reply: string;
  created_at: string;
};

export default function AdminClientInquiriesPage() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editing, setEditing] = useState<Inquiry | null>(null);
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState("answered");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setItems((await adminAPI.getAll(adminEndpoints.clientInquiries)) as Inquiry[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openReply = (item: Inquiry) => {
    setEditing(item);
    setReply(item.admin_reply || "");
    setStatus(item.status === "open" ? "answered" : item.status);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      setSaving(true);
      setError(null);
      await adminAPI.patch(adminEndpoints.clientInquiries, editing.id, {
        admin_reply: reply,
        status,
      });
      setSuccess("Reply saved");
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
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
          <h1 className="font-display text-3xl text-brand-ink">Client inquiries</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Portal messages from signed-in clients. Reply here and they will see it in their account.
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
              No client portal inquiries yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {items.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-ink">{item.subject}</p>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {item.client_name || item.client_email} · {item.status} ·{" "}
                        {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                    <button type="button" className="admin-btn-ghost" onClick={() => openReply(item)}>
                      Reply
                    </button>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">
                    {item.message}
                  </p>
                  {item.admin_reply && (
                    <div className="rounded-sm bg-[var(--surface)] border border-[var(--border-soft)] p-3 text-sm">
                      <p className="text-xs uppercase tracking-wide text-brand-gold-deep mb-1">
                        Your reply
                      </p>
                      <p className="whitespace-pre-wrap">{item.admin_reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={save} className="admin-card w-full max-w-lg p-6 space-y-4">
            <h2 className="font-display text-2xl text-brand-ink">Reply to inquiry</h2>
            <p className="text-sm text-[var(--text-secondary)]">{editing.subject}</p>
            <div>
              <label className="admin-label">Status</label>
              <select className="admin-input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="open">Open</option>
                <option value="answered">Answered</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="admin-label">Reply</label>
              <textarea
                className="admin-input min-h-[140px]"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="admin-btn-primary">
                {saving ? "Saving…" : "Send reply"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
