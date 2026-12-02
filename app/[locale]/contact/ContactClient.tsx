"use client";

import React from "react";
import { Link } from "@/i18n/routing";
import ContactForm from "@/components/ContactForm";
import { FaClock, FaEnvelope, FaMapMarkerAlt, FaPhoneAlt, FaWhatsapp } from "react-icons/fa";

const ContactPage: React.FC = () => {
  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_25%,rgba(201,162,39,0.22),transparent_42%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Let&apos;s talk</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Start your cladding project
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Share your brief from Cape Town or abroad—materials, drawings, and programme—and we will
            respond with clear next steps and pricing guidance.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-7 shadow-soft">
              <h2 className="font-display text-3xl text-brand-ink">Studio contact</h2>
              <div className="gold-rule mt-3 mb-6" />

              <ul className="space-y-5">
                <li className="flex gap-3">
                  <span className="mt-0.5 h-9 w-9 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                    <FaPhoneAlt className="text-sm" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Phone</p>
                    <a
                      href="tel:+27734260258"
                      className="font-semibold text-brand-ink hover:text-brand-gold"
                    >
                      +27 73 426 0258
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 h-9 w-9 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                    <FaEnvelope className="text-sm" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Email</p>
                    <a
                      href="mailto:info@familycladding.co.za"
                      className="font-semibold text-brand-ink hover:text-brand-gold break-all"
                    >
                      info@familycladding.co.za
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 h-9 w-9 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                    <FaMapMarkerAlt className="text-sm" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Studio</p>
                    <p className="font-semibold text-brand-ink">49 Windsor Close, Maitland</p>
                    <p className="text-sm text-[var(--text-secondary)]">Cape Town, South Africa</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 h-9 w-9 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                    <FaClock className="text-sm" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[var(--text-secondary)]">Hours</p>
                    <p className="font-semibold text-brand-ink">Mon – Fri · 08:00 – 17:00</p>
                  </div>
                </li>
              </ul>

              <a
                href="https://wa.me/27734260258"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 btn-primary"
              >
                <FaWhatsapp className="text-lg text-brand-gold" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="rounded-sm bg-brand-black text-white p-6 shadow-soft relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(201,162,39,0.2),transparent_45%)]" />
              <div className="relative z-10">
                <p className="eyebrow">What to include</p>
                <div className="gold-rule mt-3 mb-4" />
                <ul className="space-y-3 text-sm text-white/75">
                  <li className="border-l border-brand-gold pl-3">Site location and access notes</li>
                  <li className="border-l border-brand-gold pl-3">Preferred materials or finish references</li>
                  <li className="border-l border-brand-gold pl-3">Drawings, photos, or approximate square metres</li>
                  <li className="border-l border-brand-gold pl-3">Target start date or programme</li>
                </ul>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8 rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-8 shadow-soft">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-7">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl text-brand-ink">Send an enquiry</h2>
                <div className="gold-rule mt-3 mb-3" />
                <p className="text-[var(--text-secondary)]">
                  We typically respond within one business day.
                </p>
              </div>
              <Link href="/services" className="text-sm font-semibold text-brand-gold-deep hover:text-brand-gold">
                Browse services →
              </Link>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
