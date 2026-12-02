"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { FaChevronDown, FaEnvelope, FaPhoneAlt } from "react-icons/fa";

const faqs = [
  {
    question: "What cladding services do you offer?",
    answer:
      "We specialise in natural stone cladding, dry-pack stonework, timber, slate, brick, tiling, and related façade detailing for residential and commercial projects.",
  },
  {
    question: "Do you work outside Cape Town?",
    answer:
      "Yes. We are based in Maitland, Cape Town, and take on projects across South Africa and selected international sites, subject to scope, logistics, and programme.",
  },
  {
    question: "How do I request a quote?",
    answer:
      "Share drawings, site photos, preferred materials, and access notes through our contact form or WhatsApp. We review the brief and respond with material guidance and pricing direction.",
  },
  {
    question: "What information helps you price accurately?",
    answer:
      "Elevations or drawings, approximate square metres, material preferences, site access constraints, and target timing all help us recommend the right system and programme.",
  },
  {
    question: "Can invoices be issued with or without VAT?",
    answer:
      "Yes. Invoices can be issued with or without VAT as agreed for the engagement. VAT treatment is confirmed in writing with the quote or invoice correspondence.",
  },
  {
    question: "How long does a typical cladding project take?",
    answer:
      "Timelines depend on area, material, detailing complexity, weather, and site readiness. Once we review your brief, we provide a realistic programme with key milestones.",
  },
  {
    question: "Do you help with material selection?",
    answer:
      "Absolutely. We advise on stone, dry pack, timber, slate, and brick options based on architecture, durability, maintenance, and budget.",
  },
  {
    question: "Can I see examples of completed work?",
    answer:
      "Yes—browse our project gallery for completed façades and detailing. If you need examples similar to your brief, tell us the style and we will point you to relevant work.",
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_15%,rgba(201,162,39,0.22),transparent_42%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Help centre</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Frequently asked questions
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Quick answers about our cladding services, quotations, timelines, and how we work with
            clients in Cape Town and beyond.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-accent">
              Ask a question
            </Link>
            <Link href="/services" className="btn-secondary">
              View services
            </Link>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8 space-y-3">
            {faqs.map((item, index) => {
              const open = openIndex === index;
              return (
                <div
                  key={item.question}
                  className="rounded-sm border border-[var(--border-soft)] bg-white shadow-soft overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={open}
                  >
                    <span className="font-display text-xl sm:text-2xl text-brand-ink">
                      {item.question}
                    </span>
                    <span
                      className={`h-9 w-9 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    >
                      <FaChevronDown className="text-xs" />
                    </span>
                  </button>
                  {open && (
                    <div className="px-5 pb-5">
                      <div className="gold-rule mb-4" />
                      <p className="text-[var(--text-secondary)] leading-relaxed">{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="rounded-sm bg-brand-black text-white p-6 md:p-7 relative overflow-hidden shadow-soft">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(201,162,39,0.2),transparent_45%)]" />
              <div className="relative z-10">
                <p className="eyebrow">Still unsure?</p>
                <div className="gold-rule mt-3 mb-4" />
                <h2 className="font-display text-3xl tracking-tight">Talk to the studio</h2>
                <p className="mt-3 text-white/70 text-sm leading-relaxed">
                  Share your drawings or site photos and we will recommend materials, detailing, and
                  programme.
                </p>
                <div className="mt-6 space-y-3 text-sm">
                  <a
                    href="tel:+27734260258"
                    className="flex items-center gap-2 text-brand-gold hover:text-white transition-colors"
                  >
                    <FaPhoneAlt className="text-xs" />
                    +27 73 426 0258
                  </a>
                  <a
                    href="mailto:info@familycladding.co.za"
                    className="flex items-center gap-2 text-brand-gold hover:text-white transition-colors"
                  >
                    <FaEnvelope className="text-xs" />
                    info@familycladding.co.za
                  </a>
                </div>
                <Link href="/contact" className="btn-accent inline-flex mt-6">
                  Start an enquiry
                </Link>
              </div>
            </div>

            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 shadow-soft">
              <p className="eyebrow">Explore</p>
              <div className="gold-rule mt-3 mb-4" />
              <div className="space-y-2 text-sm">
                <Link href="/projects" className="block text-brand-ink hover:text-brand-gold-deep">
                  Project gallery
                </Link>
                <Link href="/services" className="block text-brand-ink hover:text-brand-gold-deep">
                  Cladding services
                </Link>
                <Link href="/about" className="block text-brand-ink hover:text-brand-gold-deep">
                  About Family Cladding
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
