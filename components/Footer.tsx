"use client";

import { useEffect, useState } from "react";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import Image from "next/image";
import NextLink from "next/link";
import { Link } from "@/i18n/routing";
import { AboutUsData, fetchAboutUsData } from "@/useAPI/fetchData";
import ErrorBoundary from "@/app/ErrorBoundary";

const Footer: React.FC = () => {
  const [aboutUsData, setAboutUsData] = useState<AboutUsData | null>(null);

  useEffect(() => {
    fetchAboutUsData().then(setAboutUsData).catch(console.error);
  }, []);

  return (
    <ErrorBoundary errorCode={0} stars={null}>
      <footer className="bg-brand-black text-white">
        <div className="container-custom py-14 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="lg:col-span-2">
              {aboutUsData?.logo && (
                <Link href="/" className="inline-block mb-5">
                  <Image
                    src={aboutUsData.logo}
                    alt="Family Cladding"
                    width={220}
                    height={80}
                    className="h-14 w-auto object-contain"
                  />
                </Link>
              )}
              <p className="text-white/70 max-w-md leading-relaxed">
                Premium natural stone cladding and construction craftsmanship for residential and
                commercial projects across South Africa and worldwide.
              </p>
              <p className="mt-4 text-xs tracking-[0.2em] uppercase text-brand-gold">
                For all kind of claddings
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
                  <a href={`tel:${aboutUsData?.phone || "+27734260258"}`} className="hover:text-brand-gold-light">
                    {aboutUsData?.phone || "+27 73 426 0258"}
                  </a>
                </li>
                <li className="flex gap-3 items-center">
                  <FaEnvelope className="text-brand-gold flex-shrink-0" />
                  <a
                    href={`mailto:${aboutUsData?.email || "info@familycladding.co.za"}`}
                    className="hover:text-brand-gold-light break-all"
                  >
                    {aboutUsData?.email || "info@familycladding.co.za"}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-2xl text-brand-gold mb-5">Explore</h3>
              <div className="space-y-2 text-sm">
                {[
                  { href: "/", label: "Home" },
                  { href: "/services", label: "Services" },
                  { href: "/projects", label: "Projects" },
                  { href: "/blog", label: "Insights" },
                  { href: "/about", label: "About Us" },
                  { href: "/contact", label: "Contact" },
                  { href: "/review", label: "Leave a review" },
                ].map((link) => (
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
              </div>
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
    </ErrorBoundary>
  );
};

export default Footer;
