"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI, adminEndpoints } from "@/lib/adminAPI";
import {
  FaBriefcase,
  FaComments,
  FaFileInvoice,
  FaImages,
  FaInfoCircle,
  FaPhoneAlt,
  FaTools,
  FaUsers,
  FaCheckCircle,
} from "react-icons/fa";

type Stats = {
  invoices: number;
  about: number;
  carousel: number;
  services: number;
  projects: number;
  team: number;
  testimonials: number;
  whyChooseUs: number;
  contacts: number;
};

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    invoices: 0,
    about: 0,
    carousel: 0,
    services: 0,
    projects: 0,
    team: 0,
    testimonials: 0,
    whyChooseUs: 0,
    contacts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setError(null);
        const [
          invoices,
          about,
          carousel,
          services,
          projects,
          team,
          testimonials,
          whyChooseUs,
          contacts,
        ] = await Promise.all([
          adminAPI.getAll(adminEndpoints.invoices),
          adminAPI.getAll(adminEndpoints.about),
          adminAPI.getAll(adminEndpoints.carousel),
          adminAPI.getAll(adminEndpoints.services),
          adminAPI.getAll(adminEndpoints.projects),
          adminAPI.getAll(adminEndpoints.team),
          adminAPI.getAll(adminEndpoints.testimonials),
          adminAPI.getAll(adminEndpoints.whyChooseUs),
          adminAPI.getAll(adminEndpoints.contacts),
        ]);

        setStats({
          invoices: invoices.length,
          about: about.length,
          carousel: carousel.length,
          services: services.length,
          projects: projects.length,
          team: team.length,
          testimonials: testimonials.length,
          whyChooseUs: whyChooseUs.length,
          contacts: contacts.length,
        });
      } catch (err) {
        console.error(err);
        setError("Unable to load dashboard stats. Sign in again if this persists.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { name: "Invoices", count: stats.invoices, href: "/admin/invoices", icon: FaFileInvoice },
    { name: "Services", count: stats.services, href: "/admin/services", icon: FaTools },
    { name: "Projects", count: stats.projects, href: "/admin/projects", icon: FaBriefcase },
    { name: "Contacts", count: stats.contacts, href: "/admin/contacts", icon: FaPhoneAlt },
    { name: "Carousel", count: stats.carousel, href: "/admin/carousel", icon: FaImages },
    { name: "Team", count: stats.team, href: "/admin/team", icon: FaUsers },
    { name: "Testimonials", count: stats.testimonials, href: "/admin/testimonials", icon: FaComments },
    { name: "About", count: stats.about, href: "/admin/about", icon: FaInfoCircle },
    { name: "Why Choose Us", count: stats.whyChooseUs, href: "/admin/why-choose-us", icon: FaCheckCircle },
  ];

  const quickActions = [
    { href: "/admin/invoices", label: "Create invoice", hint: "VAT on/off billing" },
    { href: "/admin/attendance", label: "Log attendance", hint: "Days, weeks & pay totals" },
    { href: "/admin/documents", label: "Write document", hint: "Letterhead & e-sign" },
    { href: "/admin/contacts", label: "Review enquiries", hint: "Lead inbox" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Overview</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl sm:text-4xl text-brand-ink">Dashboard</h1>
          <p className="mt-2 text-[var(--text-secondary)]">
            Content and billing overview for Family Cladding.
          </p>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 rounded-sm bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.name}
                  href={card.href}
                  className="admin-card p-5 hover:border-brand-gold transition-colors group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                        {card.name}
                      </p>
                      <p className="mt-2 font-display text-3xl text-brand-ink">{card.count}</p>
                    </div>
                    <span className="h-10 w-10 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center group-hover:bg-gold-gradient group-hover:text-brand-black transition-colors">
                      <Icon className="text-sm" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="admin-card p-6">
          <p className="eyebrow !text-brand-gold-deep">Quick actions</p>
          <div className="gold-rule mt-3 mb-5" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="rounded-sm border border-[var(--border-soft)] p-4 hover:border-brand-gold transition-colors"
              >
                <p className="font-semibold text-brand-ink">{action.label}</p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{action.hint}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
