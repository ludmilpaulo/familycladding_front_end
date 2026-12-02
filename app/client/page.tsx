"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ClientLayout from "@/components/ClientLayout";
import {
  ClientAppointment,
  ClientInquiry,
  ClientInvoice,
  ClientProject,
  clientAPI,
} from "@/lib/clientAPI";

export default function ClientDashboardPage() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [invoices, setInvoices] = useState<ClientInvoice[]>([]);
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [appointments, setAppointments] = useState<ClientAppointment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [p, inv, inq, appt] = await Promise.all([
          clientAPI.projects(),
          clientAPI.invoices(),
          clientAPI.inquiries(),
          clientAPI.appointments(),
        ]);
        setProjects(p);
        setInvoices(inv);
        setInquiries(inq);
        setAppointments(appt);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openInquiries = inquiries.filter((i) => i.status === "open").length;
  const pendingAppts = appointments.filter((a) => a.status === "pending").length;
  const unpaid = invoices.filter((i) => i.status !== "paid").length;

  const cards = [
    { label: "Projects", value: projects.length, href: "/client/projects", hint: "Track progress" },
    { label: "Open inquiries", value: openInquiries, href: "/client/inquiries", hint: "Ask a question" },
    { label: "Pending bookings", value: pendingAppts, href: "/client/appointments", hint: "Site visits" },
    { label: "Open invoices", value: unpaid, href: "/client/invoices", hint: "Sent & due" },
  ];

  return (
    <ClientLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Overview</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Dashboard</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Your cladding projects, invoices, and studio bookings in one place.
          </p>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-sm bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="admin-card p-5 hover:border-brand-gold transition-colors"
              >
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  {card.label}
                </p>
                <p className="font-display text-3xl text-brand-ink mt-2">{card.value}</p>
                <p className="text-sm text-brand-gold-deep mt-2">{card.hint}</p>
              </Link>
            ))}
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="admin-card p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-2xl text-brand-ink">Recent projects</h2>
              <Link href="/client/projects" className="text-sm font-semibold text-brand-gold-deep">
                View all
              </Link>
            </div>
            {projects.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                No projects assigned yet. Book an appointment or send an inquiry to get started.
              </p>
            ) : (
              <ul className="space-y-3">
                {projects.slice(0, 3).map((project) => (
                  <li key={project.id} className="border-b border-[var(--border-soft)] pb-3 last:border-0">
                    <div className="flex justify-between gap-3">
                      <p className="font-semibold text-brand-ink">{project.title}</p>
                      <span className="text-xs uppercase tracking-wide text-brand-gold-deep">
                        {project.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-black/5 overflow-hidden">
                      <div
                        className="h-full bg-gold-gradient"
                        style={{ width: `${Math.min(100, project.progress_percent || 0)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="admin-card p-5 space-y-3">
            <h2 className="font-display text-2xl text-brand-ink">Quick actions</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              <Link href="/client/appointments" className="admin-btn-primary justify-center">
                Book appointment
              </Link>
              <Link href="/client/inquiries" className="admin-btn-dark justify-center">
                Make inquiry
              </Link>
              <Link href="/client/invoices" className="admin-btn-ghost justify-center">
                View invoices
              </Link>
              <Link href="/client/profile" className="admin-btn-ghost justify-center">
                Edit profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ClientLayout>
  );
}
