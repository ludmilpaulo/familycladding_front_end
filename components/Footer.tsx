"use client";

import { useEffect, useState } from "react";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import Image from "next/image";
import NextLink from "next/link";
import { Link } from "@/i18n/routing";
import { AboutUsData, fetchAboutUsData } from "@/useAPI/fetchData";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Insights" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/review", label: "Leave a review" },
] as const;

export default function Footer() {
  const [aboutUsData, setAboutUsData] = useState<AboutUsData | null>(null);

  useEffect(() => {
    let active = true;
    fetchAboutUsData()
      .then((data) => {
        if (active) setAboutUsData(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  const phone = aboutUsData?.phone || "+27734260258";
  const email = aboutUsData?.email || "info@familycladding.co.za";

  return (
    <footer className="bg-brand-black text-white border-t border-white/10">
      <div className="container-custom py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 mb-5">
              <Image
                src="/brand/logo.png"
                alt="Family Cladding"
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
              <span className="font-display text-2xl text-brand-gold leading-none">
                Family Cladding
              </span>
            </Link>
            <p className="text-white/70 max-w-md leading-relaxed text-sm sm:text-base">
              Premium natural stone cladding and construction craftsmanship for residential and
              commercial projects across South Africa and worldwide.
            </p>
          </div>

          <div>
            <h3 className="font-display text-2xl text-brand-gold mb-5">Contact</h3>
            <ul className="space-y-4 text-white/75 text-sm">
              <li className="flex gap-3">
                <FaMapMarkerAlt className="mt-1 text-brand-gold flex-shrink-0" />
                <span>
                  49 Windsor Close, Maitland
                  <br />
                  Cape Town, South Africa
                </span>
              </li>
              <li className="flex gap-3 items-center">
                <FaPhoneAlt className="text-brand-gold flex-shrink-0" />
                <a href={`tel:${phone}`} className="hover:text-brand-gold-light">
                  {phone}
                </a>
              </li>
              <li className="flex gap-3 items-center">
                <FaEnvelope className="text-brand-gold flex-shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-brand-gold-light break-all">
                  {email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-2xl text-brand-gold mb-5">Explore</h3>
            <nav className="space-y-2 text-sm" aria-label="Footer">
              {EXPLORE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-white/75 hover:text-brand-gold-light transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <NextLink
                href="/client/login"
                className="block text-white/75 hover:text-brand-gold-light transition-colors"
              >
                Client login
              </NextLink>
            </nav>
            <Link href="/contact" className="btn-accent mt-6 inline-flex">
              Get Free Quote
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-custom py-5 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-sm text-white/50">
          <p>&copy; {new Date().getFullYear()} Family Cladding. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy" className="hover:text-brand-gold-light">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-brand-gold-light">
              Terms of Service
            </Link>
            <Link href="/faq" className="hover:text-brand-gold-light">
              FAQ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
