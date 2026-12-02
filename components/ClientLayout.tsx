"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaBars,
  FaCalendarAlt,
  FaComments,
  FaFileInvoice,
  FaHome,
  FaProjectDiagram,
  FaSignOutAlt,
  FaTimes,
  FaUser,
} from "react-icons/fa";
import {
  clearClientSession,
  getClientToken,
  getClientUser,
  isAdminUser,
  promoteClientSessionToAdmin,
} from "@/lib/clientAPI";

const nav = [
  { href: "/client", label: "Dashboard", icon: FaHome, exact: true },
  { href: "/client/projects", label: "Projects", icon: FaProjectDiagram },
  { href: "/client/invoices", label: "Invoices", icon: FaFileInvoice },
  { href: "/client/inquiries", label: "Inquiries", icon: FaComments },
  { href: "/client/appointments", label: "Appointments", icon: FaCalendarAlt },
  { href: "/client/profile", label: "Profile", icon: FaUser },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const user = getClientUser();

  useEffect(() => {
    if (!getClientToken()) {
      router.replace("/client/login");
      return;
    }
    if (isAdminUser(getClientUser()) && promoteClientSessionToAdmin()) {
      router.replace("/admin");
      return;
    }
    setReady(true);
  }, [router]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const logout = () => {
    clearClientSession();
    router.push("/client/login");
  };

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface)]">
        <p className="text-sm uppercase tracking-wide text-brand-gold-deep">Loading client area…</p>
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-brand-black text-white">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-brand-gold">Family Cladding</p>
          <h1 className="font-display text-xl leading-tight">Client area</h1>
        </div>
        <button
          type="button"
          className="lg:hidden h-9 w-9 rounded-sm border border-white/15 text-brand-gold flex items-center justify-center"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <FaTimes />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-sm transition-colors ${
                    active
                      ? "bg-brand-gold text-brand-black font-semibold"
                      : "text-white/75 hover:bg-white/5 hover:text-brand-gold-light"
                  }`}
                >
                  <Icon className={active ? "text-brand-black" : "text-brand-gold"} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-white/10 p-4 space-y-3">
        <p className="text-xs text-white/55 truncate">{user?.email || "Client"}</p>
        <button type="button" onClick={logout} className="admin-btn-ghost !bg-transparent !text-brand-gold !border-white/20 w-full">
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--surface)]">
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          aria-label="Close overlay"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[min(16rem,85vw)] transform transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebar}
      </aside>

      <div className="lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-white/95 backdrop-blur px-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              className="lg:hidden h-10 w-10 shrink-0 rounded-sm border border-[var(--border-soft)] flex items-center justify-center"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <FaBars />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.16em] text-brand-gold-deep">Portal</p>
              <h2 className="font-display text-lg sm:text-xl text-brand-ink truncate">
                {user?.name || "Welcome"}
              </h2>
            </div>
          </div>
          <Link href="/" className="admin-btn-ghost !py-2 text-sm">
            View site
          </Link>
        </header>
        <main className="p-3 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-6xl mx-auto min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
