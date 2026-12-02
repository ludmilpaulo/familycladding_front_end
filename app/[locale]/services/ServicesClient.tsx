"use client";

import React, { useEffect, useState } from "react";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import { FaClipboardList, FaHardHat, FaDraftingCompass } from "react-icons/fa";
import ServiceCard from "@/components/ServiceCard";
import { fetchServices } from "@/useAPI/fetchData";
import { Service } from "@/types";

const processSteps = [
  {
    icon: FaClipboardList,
    title: "Brief & site review",
    text: "Share drawings, photos, or a site visit brief so we can match materials to the elevation.",
  },
  {
    icon: FaDraftingCompass,
    title: "Material & detailing",
    text: "We recommend stone, dry pack, timber, slate, or brick systems with clean junction detailing.",
  },
  {
    icon: FaHardHat,
    title: "Install & handover",
    text: "Precise on-site craftsmanship with programme clarity from first course to final clean-down.",
  },
];

const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchServices();
        setServices(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load services right now.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(201,162,39,0.22),transparent_40%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Capabilities</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Cladding services for lasting façades
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Natural stone, dry pack, timber, brick, slate, and specialist installations for residential
            and commercial elevations—detailed for durability and architectural finish.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-accent">
              Request a specification
            </Link>
            <Link href="/projects" className="btn-secondary">
              See completed work
            </Link>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <p className="eyebrow">Service range</p>
              <div className="gold-rule mt-3 mb-3" />
              <h2 className="font-display text-3xl sm:text-4xl text-brand-ink">
                {loading
                  ? "Loading services…"
                  : `${services.length} service${services.length === 1 ? "" : "s"}`}
              </h2>
            </div>
            <p className="text-[var(--text-secondary)] max-w-md md:text-right">
              From quarry stone to timber and brick compositions—choose a finish, then talk through
              detailing and programme.
            </p>
          </div>

          {loading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[28rem] rounded-sm bg-black/5 animate-pulse" />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-rose-800">
              {error}
            </div>
          )}

          {!loading && !error && services.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ServiceCard service={service} />
                </motion.div>
              ))}
            </div>
          )}

          {!loading && !error && services.length === 0 && (
            <div className="rounded-sm border border-[var(--border-soft)] bg-white p-10 text-center shadow-soft">
              <p className="font-display text-3xl text-brand-ink">Services coming soon</p>
              <p className="mt-3 text-[var(--text-secondary)] max-w-lg mx-auto">
                Contact us for a cladding brief and we will recommend materials for your site.
              </p>
              <Link href="/contact" className="btn-accent inline-flex mt-6">
                Request a quote
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="pb-4 md:pb-8">
        <div className="container-custom">
          <div className="rounded-sm bg-white border border-[var(--border-soft)] p-8 md:p-10 shadow-soft">
            <p className="eyebrow">How we work</p>
            <div className="gold-rule mt-3 mb-4" />
            <h2 className="font-display text-3xl sm:text-4xl text-brand-ink max-w-2xl">
              A clear path from enquiry to finished elevation
            </h2>
            <div className="mt-8 grid md:grid-cols-3 gap-6">
              {processSteps.map((step, index) => (
                <div key={step.title} className="relative">
                  <div className="h-11 w-11 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center mb-4">
                    <step.icon className="text-sm" />
                  </div>
                  <p className="text-xs uppercase tracking-[0.14em] text-brand-gold-deep font-semibold mb-2">
                    Step {index + 1}
                  </p>
                  <h3 className="font-display text-2xl text-brand-ink">{step.title}</h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding pt-10">
        <div className="container-custom">
          <div className="rounded-sm bg-brand-black text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(201,162,39,0.2),transparent_40%)]" />
            <div className="relative z-10">
              <p className="eyebrow">Next step</p>
              <div className="gold-rule mt-3 mb-4" />
              <h3 className="font-display text-3xl tracking-tight">
                Need a tailored cladding specification?
              </h3>
              <p className="mt-3 text-white/70 max-w-xl">
                Share drawings or site photos and we will recommend materials, detailing, and programme.
              </p>
            </div>
            <Link href="/contact" className="btn-accent relative z-10 w-full sm:w-auto justify-center whitespace-nowrap">
              Start an enquiry
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;
