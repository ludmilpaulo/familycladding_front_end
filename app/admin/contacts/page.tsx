"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI, adminEndpoints, Contact } from "@/lib/adminAPI";

const ContactsAdmin: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Contact | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await adminAPI.getAll(adminEndpoints.contacts);
      setContacts(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this enquiry?")) return;
    try {
      await adminAPI.delete(adminEndpoints.contacts, id);
      if (selected?.id === id) setSelected(null);
      fetchContacts();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="eyebrow !text-brand-gold-deep">Inbox</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-3xl text-brand-ink">Contact messages</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {contacts.length} enquir{contacts.length === 1 ? "y" : "ies"} received
            </p>
          </div>
          <button type="button" onClick={fetchContacts} className="admin-btn-ghost">
            Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-sm bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 admin-card overflow-hidden">
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-brand-black text-brand-gold">
                    <tr>
                      {["Name", "Email", "Subject", "Date", ""].map((label) => (
                        <th
                          key={label || "actions"}
                          className="px-4 py-3 text-left text-[11px] uppercase tracking-[0.12em]"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {contacts.map((contact) => (
                      <tr
                        key={contact.id}
                        className={`hover:bg-[var(--surface)] cursor-pointer ${
                          selected?.id === contact.id ? "bg-[var(--surface)]" : ""
                        }`}
                        onClick={() => setSelected(contact)}
                      >
                        <td className="px-4 py-3 text-sm font-medium text-brand-ink">{contact.name}</td>
                        <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">{contact.email}</td>
                        <td className="px-4 py-3 text-sm text-brand-ink max-w-[12rem] truncate">
                          {contact.subject}
                        </td>
                        <td className="px-4 py-3 text-sm text-[var(--text-secondary)] whitespace-nowrap">
                          {contact.timestamp
                            ? new Date(contact.timestamp).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            className="admin-btn-danger !py-1.5 !px-3"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(contact.id);
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-[var(--border-soft)]">
                {contacts.map((contact) => (
                  <button
                    key={contact.id}
                    type="button"
                    className="w-full text-left p-4 hover:bg-[var(--surface)]"
                    onClick={() => setSelected(contact)}
                  >
                    <p className="font-semibold text-brand-ink">{contact.name}</p>
                    <p className="text-sm text-[var(--text-secondary)]">{contact.subject}</p>
                  </button>
                ))}
              </div>

              {contacts.length === 0 && (
                <div className="text-center py-12 text-[var(--text-secondary)]">
                  No contact messages yet
                </div>
              )}
            </div>

            <aside className="lg:col-span-5 admin-card p-5 min-h-[20rem]">
              {selected ? (
                <div className="space-y-4">
                  <div>
                    <p className="eyebrow !text-brand-gold-deep">Enquiry</p>
                    <div className="gold-rule mt-3 mb-3" />
                    <h2 className="font-display text-2xl text-brand-ink">{selected.subject}</h2>
                  </div>
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="admin-label">Name</dt>
                      <dd className="text-brand-ink">{selected.name}</dd>
                    </div>
                    <div>
                      <dt className="admin-label">Email</dt>
                      <dd>
                        <a
                          href={`mailto:${selected.email}`}
                          className="text-brand-gold-deep hover:underline"
                        >
                          {selected.email}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="admin-label">Phone</dt>
                      <dd className="text-brand-ink">{selected.phone || "—"}</dd>
                    </div>
                    <div>
                      <dt className="admin-label">Company</dt>
                      <dd className="text-brand-ink">{selected.company || "—"}</dd>
                    </div>
                    <div>
                      <dt className="admin-label">Address</dt>
                      <dd className="text-brand-ink">{selected.address || "—"}</dd>
                    </div>
                    <div>
                      <dt className="admin-label">Message</dt>
                      <dd className="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
                        {selected.message}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-[var(--text-secondary)]">
                  Select a message to read the full enquiry.
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ContactsAdmin;
