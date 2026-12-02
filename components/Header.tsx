"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaBars, FaClock, FaMapMarkerAlt, FaPhoneAlt, FaTimes } from "react-icons/fa";
import Image from "next/image";
import NextLink from "next/link";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { baseAPI } from "@/useAPI/fetchData";
import { unwrapList } from "@/lib/config";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { trackEvent } from "@/components/seo/Analytics";

interface HeaderData {
  phone: string;
  address: string;
  logo: string;
}

const Header: React.FC = () => {
  const t = useTranslations();
  const pathname = usePathname();
  const [headerData, setHeaderData] = useState<HeaderData | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    fetch(`${baseAPI}/info/aboutus/`)
      .then((response) => response.json())
      .then((data) => setHeaderData(unwrapList<HeaderData>(data)[0] || null))
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMenuOpen]);

  const navItems = [
    { href: "/", label: t("nav.home") },
    { href: "/services", label: t("nav.services") },
    { href: "/projects", label: t("nav.projects") },
    { href: "/about", label: t("nav.about") },
    { href: "/blog", label: t("nav.blog") },
    { href: "/contact", label: t("nav.contact") },
  ];

  const phone = headerData?.phone || "+27 73 426 0258";
  const address = headerData?.address || "Maitland, Cape Town";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 border-b border-brand-gold/30 ${
        isScrolled ? "bg-black/95 backdrop-blur-md shadow-soft" : "bg-black"
      }`}
    >
      <div className="hidden md:block border-b border-brand-gold/20 bg-[#0f0f0f]">
        <div className="container-custom h-9 flex items-center justify-between text-xs text-white/75 gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 shrink-0 hover:text-brand-gold"
              onClick={() => trackEvent("phone_click", { location: "header_bar" })}
            >
              <FaPhoneAlt className="text-brand-gold" />
              {phone}
            </a>
            <span className="inline-flex items-center gap-2 min-w-0 truncate">
              <FaMapMarkerAlt className="text-brand-gold shrink-0" />
              <span className="truncate">{address}</span>
            </span>
            <span className="hidden xl:inline-flex items-center gap-2 shrink-0">
              <FaClock className="text-brand-gold" />
              {t("header.hours")}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <p className="tracking-[0.18em] uppercase text-brand-gold hidden lg:block">
              {t("header.tagline")}
            </p>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="container-custom h-[4.25rem] md:h-[4.75rem] flex items-center justify-between gap-3">
        <Link href="/" className="relative flex-shrink-0 max-w-[70%]">
          {headerData?.logo ? (
            <Image
              src={headerData.logo}
              alt="Family Cladding"
              width={240}
              height={72}
              priority
              className="h-11 sm:h-12 md:h-14 w-auto max-w-full object-contain drop-shadow-[0_0_18px_rgba(201,162,39,0.28)]"
            />
          ) : (
            <span className="font-display text-xl sm:text-2xl text-brand-gold">Family Cladding</span>
          )}
        </Link>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium tracking-wide transition-colors ${
                  active ? "text-brand-gold" : "text-white/85 hover:text-brand-gold-light"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="md:hidden">
            <LanguageSwitcher />
          </div>
          <Link
            href="/contact"
            className="hidden sm:inline-flex btn-accent !py-2.5 !px-5 text-sm"
            onClick={() => trackEvent("quote_cta_click", { location: "header" })}
          >
            {t("cta.quote")}
          </Link>
          <button
            type="button"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
            className="lg:hidden text-white p-2.5 min-h-[44px] min-w-[44px] rounded-sm border border-white/15 hover:border-brand-gold flex items-center justify-center"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="lg:hidden border-t border-white/10 bg-brand-black max-h-[calc(100dvh-4.25rem)] overflow-y-auto"
          >
            <div className="container-custom py-4 space-y-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-3 py-3.5 min-h-[48px] rounded-sm transition-colors ${
                      active
                        ? "text-brand-gold bg-white/5"
                        : "text-white/90 hover:text-brand-gold hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <NextLink href="/client/login" className="block px-3 py-3.5 text-white/70">
                {t("nav.clientLogin")}
              </NextLink>
              <Link href="/contact" className="btn-accent w-full mt-3">
                {t("cta.quote")}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
