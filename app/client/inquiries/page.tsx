"use client";

import React, { useEffect, useState } from "react";
import ClientLayout from "@/components/ClientLayout";
import { ClientInquiry, clientAPI } from "@/lib/clientAPI";

export default function ClientInquiriesPage() {
  const [items, setItems] = useState<ClientInquiry[]>([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setItems(await clientAPI.inquiries());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inquiries");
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
      await clientAPI.createInquiry({ subject: subject.trim(), message: message.trim() });
      setSubject("");
      setMessage("");
      setSuccess("Inquiry sent — we will reply in your portal.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ClientLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Support</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Inquiries</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Ask about materials, timelines, site access, or an existing project.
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
          <h2 className="font-display text-2xl text-brand-ink">New inquiry</h2>
          <div>
            <label className="admin-label">Subject *</label>
            <input
              required
              className="admin-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div>
            <label className="admin-label">Message *</label>
            <textarea
              required
              className="admin-input min-h-[120px]"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <button type="submit" disabled={saving} className="admin-btn-primary">
            {saving ? "Sending…" : "Send inquiry"}
          </button>
        </form>

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-16 bg-black/5 animate-pulse rounded-sm" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
              No inquiries yet.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {items.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-brand-ink">{item.subject}</h3>
                    <span className="text-xs uppercase tracking-wide text-brand-gold-deep">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">
                    {item.message}
                  </p>
                  {item.admin_reply && (
                    <div className="rounded-sm bg-[var(--surface)] border border-[var(--border-soft)] p-3 text-sm">
                      <p className="text-xs uppercase tracking-wide text-brand-gold-deep mb-1">
                        Studio reply
                      </p>
                      <p className="text-brand-ink whitespace-pre-wrap">{item.admin_reply}</p>
                    </div>
                  )}
                  <p className="text-xs text-[var(--text-secondary)]">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ClientLayout>
  );
}
