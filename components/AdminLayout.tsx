"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaBars,
  FaBriefcase,
  FaBuilding,
  FaCalendarAlt,
  FaCalendarCheck,
  FaCheckCircle,
  FaComments,
  FaFileAlt,
  FaFileInvoice,
  FaImages,
  FaInfoCircle,
  FaPhoneAlt,
  FaProjectDiagram,
  FaQuestionCircle,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaTools,
  FaUsers,
  FaExternalLinkAlt,
  FaSearch,
  FaExchangeAlt,
  FaNewspaper,
} from "react-icons/fa";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: "Dashboard", href: "/admin", icon: FaTachometerAlt },
  { name: "Invoices", href: "/admin/invoices", icon: FaFileInvoice },
  { name: "Attendance", href: "/admin/attendance", icon: FaCalendarCheck },
  { name: "Documents", href: "/admin/documents", icon: FaFileAlt },
  { name: "Client projects", href: "/admin/client-projects", icon: FaProjectDiagram },
  { name: "Appointments", href: "/admin/appointments", icon: FaCalendarAlt },
  { name: "Client inquiries", href: "/admin/client-inquiries", icon: FaQuestionCircle },
  { name: "About Us", href: "/admin/about", icon: FaInfoCircle },
  { name: "Carousel", href: "/admin/carousel", icon: FaImages },
  { name: "Services", href: "/admin/services", icon: FaTools },
  { name: "Projects", href: "/admin/projects", icon: FaBriefcase },
  { name: "Team", href: "/admin/team", icon: FaUsers },
  { name: "Testimonials", href: "/admin/testimonials", icon: FaComments },
  { name: "Why Choose Us", href: "/admin/why-choose-us", icon: FaCheckCircle },
  { name: "Contacts", href: "/admin/contacts", icon: FaPhoneAlt },
  { name: "SEO", href: "/admin/seo", icon: FaSearch },
  { name: "Blog", href: "/admin/blog", icon: FaNewspaper },
  { name: "Redirects", href: "/admin/redirects", icon: FaExchangeAlt },
];

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/admin/login");
    } else {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_refresh");
    router.push("/admin/login");
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface)]">
        <div className="text-sm tracking-wide uppercase text-brand-gold-deep">Loading admin…</div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const sidebar = (
    <div className="flex h-full flex-col bg-brand-black text-white">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-brand-gold">Family Cladding</p>
          <h1 className="font-display text-xl text-white leading-tight">Admin</h1>
        </div>
        <button
          type="button"
          className="lg:hidden h-9 w-9 rounded-sm border border-white/15 text-brand-gold flex items-center justify-center"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <FaTimes />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-sm transition-colors ${
                    active
                      ? "bg-brand-gold text-brand-black font-semibold"
                      : "text-white/75 hover:bg-white/5 hover:text-brand-gold-light"
                  }`}
                >
                  <Icon className={`text-sm ${active ? "text-brand-black" : "text-brand-gold"}`} />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-2 text-xs text-white/50">
          <FaBuilding className="text-brand-gold" />
          Studio control panel
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--surface)]">
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          aria-label="Close overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[min(16rem,85vw)] transform transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}
      </aside>

      <div className="lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-white/95 backdrop-blur px-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden h-10 w-10 shrink-0 rounded-sm border border-[var(--border-soft)] text-brand-ink flex items-center justify-center"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <FaBars />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.16em] text-brand-gold-deep">Control panel</p>
              <h2 className="font-display text-lg sm:text-xl text-brand-ink leading-tight truncate">Admin panel</h2>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-sm border border-[var(--border-soft)] bg-white text-brand-ink hover:border-brand-gold transition-colors"
            >
              <FaExternalLinkAlt className="text-xs text-brand-gold" />
              <span className="hidden sm:inline">View site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-sm bg-brand-black text-brand-gold hover:text-white transition-colors"
            >
              <FaSignOutAlt className="text-xs" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="p-3 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
