"use client";

import React, { useEffect, useState } from "react";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import MainBanner from "@/components/MainBanner";
import ServiceCard from "@/components/ServiceCard";
import { fetchServices, fetchProjects, fetchTestimonials, Testimonial } from "@/useAPI/fetchData";
import { mediaUrl } from "@/lib/config";
import { Service, Project } from "@/types";

const Home: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [serviceData, projectData, testimonialData] = await Promise.all([
          fetchServices(),
          fetchProjects(),
          fetchTestimonials().catch(() => []),
        ]);
        setServices(serviceData.slice(0, 6));
        setProjects(projectData.slice(0, 3));
        setTestimonials(testimonialData.slice(0, 3));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="bg-stone-sheen">
      <MainBanner />

      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-2xl">
            <p className="eyebrow">Craftsmanship without borders</p>
            <div className="gold-rule mt-4 mb-5" />
            <h2 className="display-title">Stone façades built for lasting presence</h2>
            <p className="mt-4 text-[var(--text-secondary)] text-lg">
              From Cape Town quarries to international briefs, Family Cladding delivers consistent
              material quality, precise installation, and architecture-ready finishes.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {[
              { label: "Years of craft", value: "10+" },
              { label: "Project types", value: "Residential & commercial" },
              { label: "Materials", value: "Quarry-sourced" },
              { label: "Reach", value: "SA & worldwide" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-sm border border-[var(--border-soft)] bg-white/80 p-4 sm:p-5 shadow-soft min-w-0"
              >
                <p className="font-display text-xl sm:text-2xl md:text-3xl text-brand-ink leading-tight break-words">
                  {stat.value}
                </p>
                <p className="text-sm text-[var(--text-secondary)] mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">Services</p>
              <div className="gold-rule mt-4 mb-4" />
              <h2 className="display-title text-4xl sm:text-5xl">Specialist cladding solutions</h2>
            </div>
            <Link href="/services" className="btn-primary">
              All services
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 animate-pulse bg-black/5 rounded-sm" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                >
                  <ServiceCard service={service} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-padding bg-brand-black text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(201,162,39,0.18),transparent_40%)]" />
        <div className="container-custom relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="eyebrow">Why Family Cladding</p>
            <div className="gold-rule mt-4 mb-5" />
            <h2 className="font-display text-4xl sm:text-5xl tracking-tight">
              Reliable partners for architects, developers, and homeowners
            </h2>
            <p className="mt-4 text-white/70 text-lg">
              We manage sourcing, detailing, and installation with the same discipline—so every
              elevation reads intentional, durable, and beautifully finished.
            </p>
          </div>
          <ul className="space-y-4">
            {[
              "Registered quarry relationships for consistent stone quality",
              "Detail-focused installation for façades that age gracefully",
              "Clear communication from quote through handover",
              "Experience across residential, commercial, and landscape work",
            ].map((item) => (
              <li key={item} className="flex gap-3 text-white/85 border-l-2 border-brand-gold pl-4">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="section-padding">
          <div className="container-custom">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
              <div>
                <p className="eyebrow">Selected work</p>
                <div className="gold-rule mt-4 mb-4" />
                <h2 className="display-title text-4xl sm:text-5xl">Projects that speak for us</h2>
              </div>
              <Link href="/projects" className="btn-primary">
                Browse gallery
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="group overflow-hidden rounded-sm bg-white border border-[var(--border-soft)] shadow-soft"
                >
                  <div className="relative h-56 bg-neutral-200">
                    {project.pictures?.[0]?.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={mediaUrl(project.pictures[0].image)}
                        alt={project.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-2xl text-brand-ink">{project.name}</h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-3">
                      {project.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="pb-20">
          <div className="container-custom">
            <p className="eyebrow">Client voices</p>
            <div className="gold-rule mt-4 mb-4" />
            <h2 className="display-title text-4xl sm:text-5xl mb-10">Trusted by clients</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-sm border border-[var(--border-soft)] bg-white p-6 shadow-soft"
                >
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    &ldquo;{item.content}&rdquo;
                  </p>
                  <footer className="mt-5">
                    <p className="font-semibold text-brand-ink">{item.author}</p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {[item.position, item.company].filter(Boolean).join(" · ")}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section-padding bg-brand-black text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gold-gradient opacity-10" />
        <div className="container-custom text-center max-w-3xl mx-auto relative z-10">
          <p className="eyebrow">Next step</p>
          <div className="gold-rule mx-auto mt-4 mb-5" />
          <h2 className="font-display text-4xl sm:text-5xl tracking-tight">
            Ready to specify your next façade?
          </h2>
          <p className="mt-4 text-white/70 text-lg">
            Tell us about your project brief—local or international—and we will tailor materials,
            detailing, and programme to your budget.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-accent">
              Get a free quote
            </Link>
            <Link href="/about" className="btn-secondary">
              About the studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
