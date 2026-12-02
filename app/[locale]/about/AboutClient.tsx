"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/routing";
import CmsImage from "@/components/CmsImage";
import { motion } from "framer-motion";
import {
  FaEnvelope,
  FaHandshake,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaShieldAlt,
  FaTools,
} from "react-icons/fa";
import {
  AboutUsData,
  fetchAboutUsData,
  fetchTeamData,
  fetchTestimonials,
  Testimonial,
} from "@/useAPI/fetchData";
import { mediaUrl } from "@/lib/config";
import { TeamMemberData } from "@/types";

const AboutPage: React.FC = () => {
  const [aboutUsData, setAboutUsData] = useState<AboutUsData | null>(null);
  const [team, setTeam] = useState<TeamMemberData[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [about, teamData, testimonialData] = await Promise.all([
          fetchAboutUsData(),
          fetchTeamData().catch(() => []),
          fetchTestimonials().catch(() => []),
        ]);
        setAboutUsData(about);
        setTeam(teamData);
        setTestimonials(testimonialData.slice(0, 3));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const years = useMemo(() => {
    if (!aboutUsData?.born_date) return "10+";
    const founded = new Date(aboutUsData.born_date).getFullYear();
    if (!Number.isFinite(founded)) return "10+";
    return `${Math.max(1, new Date().getFullYear() - founded)}+`;
  }, [aboutUsData?.born_date]);

  const renderHtmlContent = (html: string) => {
    if (typeof window === "undefined") return html;
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    doc.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src");
      if (src) img.setAttribute("src", mediaUrl(src));
    });
    return doc.body.innerHTML;
  };

  const values = [
    {
      icon: FaHandshake,
      title: "Trust & reliability",
      description:
        "Clear communication, honest timelines, and dependable delivery from first site visit to handover.",
    },
    {
      icon: FaTools,
      title: "Quality craftsmanship",
      description:
        "Quarry-sourced materials and precise installation detailing for façades that age with dignity.",
    },
    {
      icon: FaShieldAlt,
      title: "Safety & standards",
      description:
        "Disciplined site practice and careful workmanship so every elevation is built to last.",
    },
  ];

  const expertise = [
    "Natural stone cladding",
    "Dry pack stonework",
    "Gabion structures",
    "Timber & slate façades",
    "Brick cladding",
    "Commercial & residential detailing",
  ];

  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        {aboutUsData?.backgroundImage && (
          <CmsImage
            src={mediaUrl(aboutUsData.backgroundImage)}
            alt=""
            fill
            priority
            className="object-cover opacity-35"
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-hero-veil" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(201,162,39,0.22),transparent_40%)]" />
        <div className="page-hero-inner !pt-12 !pb-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <p className="eyebrow">Our story</p>
            <div className="gold-rule mt-4 mb-5" />
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight">
              About Family Cladding
            </h1>
            <p className="mt-5 text-lg text-white/75 max-w-2xl">
              Premium natural stone cladding and construction craftsmanship from Cape Town—serving
              homes, commercial façades, and projects worldwide.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-accent">
                Request a quote
              </Link>
              <Link href="/projects" className="btn-secondary">
                View projects
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-7"
          >
            <p className="eyebrow">Who we are</p>
            <div className="gold-rule mt-4 mb-5" />
            <h2 className="display-title text-4xl sm:text-5xl">
              Built on consistency, finished with care
            </h2>
            {loading && (
              <div className="mt-8 space-y-3">
                <div className="h-4 bg-black/5 rounded animate-pulse" />
                <div className="h-4 bg-black/5 rounded animate-pulse w-5/6" />
                <div className="h-4 bg-black/5 rounded animate-pulse w-4/6" />
              </div>
            )}
            {aboutUsData?.about ? (
              <div
                className="rich-content mt-6 space-y-4 text-[var(--text-secondary)] leading-relaxed text-base md:text-lg
                [&_p]:mb-4 [&_strong]:text-brand-ink [&_img]:rounded-sm [&_img]:shadow-soft [&_img]:my-4"
                dangerouslySetInnerHTML={{ __html: renderHtmlContent(aboutUsData.about) }}
              />
            ) : (
              !loading && (
                <p className="mt-6 text-[var(--text-secondary)] text-lg leading-relaxed">
                  Family Cladding is a Cape Town–based specialist in natural stone cladding, gabions,
                  and premium façade craftsmanship—delivering consistent quality for residential and
                  commercial projects across South Africa and beyond.
                </p>
              )
            )}
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-5"
          >
            <div className="rounded-sm border border-[var(--border-soft)] bg-white p-6 shadow-soft">
              {aboutUsData?.logo && (
                <div className="rounded-sm bg-brand-black p-6 mb-6 flex items-center justify-center">
                  <CmsImage
                    src={mediaUrl(aboutUsData.logo)}
                    alt="Family Cladding logo"
                    width={280}
                    height={120}
                    className="h-16 w-auto object-contain"
                  />
                </div>
              )}
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-[var(--text-secondary)]">Established</dt>
                  <dd className="font-semibold text-brand-ink mt-1">
                    {aboutUsData?.born_date
                      ? new Date(aboutUsData.born_date).getFullYear()
                      : "2014"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">Studio</dt>
                  <dd className="font-semibold text-brand-ink mt-1">
                    {aboutUsData?.address || "49 Windsor Close, Maitland"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">Contact</dt>
                  <dd className="mt-1 space-y-1">
                    <a
                      href={`tel:${aboutUsData?.phone || "+27734260258"}`}
                      className="block font-semibold text-brand-ink hover:text-brand-gold"
                    >
                      {aboutUsData?.phone || "+27 73 426 0258"}
                    </a>
                    <a
                      href={`mailto:${aboutUsData?.email || "info@familycladding.co.za"}`}
                      className="block font-semibold text-brand-ink hover:text-brand-gold"
                    >
                      {aboutUsData?.email || "info@familycladding.co.za"}
                    </a>
                  </dd>
                </div>
              </dl>
              <Link href="/contact" className="btn-accent w-full mt-6">
                Start a project conversation
              </Link>
            </div>
          </motion.aside>
        </div>
      </section>

      <section className="bg-brand-black text-white py-14 md:py-16">
        <div className="container-custom grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: years, label: "Years of craft" },
            { value: "Nationwide", label: "Project reach in SA" },
            { value: "Quarry-led", label: "Material sourcing" },
            { value: "Worldwide", label: "Client briefs welcomed" },
          ].map((item) => (
            <div key={item.label} className="border-l border-brand-gold/50 pl-4 min-w-0">
              <p className="font-display text-2xl sm:text-3xl text-brand-gold-light break-words">{item.value}</p>
              <p className="text-sm text-white/65 mt-2">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-2xl">
            <p className="eyebrow">Principles</p>
            <div className="gold-rule mt-4 mb-5" />
            <h2 className="display-title text-4xl sm:text-5xl">How we work</h2>
            <p className="mt-4 text-[var(--text-secondary)] text-lg">
              Every elevation is guided by the same standards—whether the brief is residential,
              commercial, or landscape.
            </p>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="bg-white border border-[var(--border-soft)] rounded-sm p-7 shadow-soft"
              >
                <div className="w-12 h-12 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center mb-5">
                  <value.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-2xl text-brand-ink">{value.title}</h3>
                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-custom grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="eyebrow">Expertise</p>
            <div className="gold-rule mt-4 mb-5" />
            <h2 className="display-title text-4xl sm:text-5xl">Specialist cladding capability</h2>
            <p className="mt-4 text-[var(--text-secondary)] text-lg">
              From dry pack and gabions to timber, slate, and brick—Family Cladding delivers
              architecture-ready finishes with consistent material quality.
            </p>
          </div>
          <ul className="grid sm:grid-cols-2 gap-3">
            {expertise.map((item) => (
              <li
                key={item}
                className="bg-white border border-[var(--border-soft)] rounded-sm px-4 py-4 text-sm font-medium text-brand-ink shadow-soft flex items-center gap-3"
              >
                <span className="h-2 w-2 rounded-full bg-brand-gold flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {team.length > 0 && (
        <section className="section-padding bg-white border-y border-[var(--border-soft)]">
          <div className="container-custom">
            <div className="max-w-2xl mb-10">
              <p className="eyebrow">People</p>
              <div className="gold-rule mt-4 mb-5" />
              <h2 className="display-title text-4xl sm:text-5xl">Leadership & craft</h2>
              <p className="mt-4 text-[var(--text-secondary)] text-lg">
                Experienced professionals guiding specification, sourcing, and installation.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {team.map((member, index) => (
                <motion.article
                  key={member.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-sm overflow-hidden border border-[var(--border-soft)] bg-stone-sheen shadow-soft"
                >
                  <div className="relative h-64 bg-neutral-200">
                    {member.image && (
                      <CmsImage
                        src={mediaUrl(member.image)}
                        alt={member.name}
                        fill
                        className="object-cover"
                        sizes="(max-width:768px) 100vw, 33vw"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-2xl text-brand-ink">{member.name}</h3>
                    <p className="text-sm text-brand-gold-deep font-semibold mt-1">{member.title}</p>
                    {member.bio && (
                      <p className="mt-3 text-sm text-[var(--text-secondary)] line-clamp-3">
                        {member.bio}
                      </p>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section-padding">
          <div className="container-custom">
            <div className="max-w-2xl mb-10">
              <p className="eyebrow">Testimonials</p>
              <div className="gold-rule mt-4 mb-5" />
              <h2 className="display-title text-4xl sm:text-5xl">Client confidence</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-sm border border-[var(--border-soft)] bg-white p-6 shadow-soft"
                >
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    &ldquo;{item.content}&rdquo;
                  </p>
                  <footer className="mt-5 flex items-center gap-3">
                    {item.image && (
                      <CmsImage
                        src={mediaUrl(item.image)}
                        alt={item.author}
                        width={44}
                        height={44}
                        className="rounded-full object-cover h-11 w-11"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-brand-ink">{item.author}</p>
                      <p className="text-sm text-[var(--text-secondary)]">
                        {[item.position, item.company].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-20">
        <div className="container-custom">
          <div className="rounded-sm bg-brand-black text-white p-8 md:p-12 grid lg:grid-cols-2 gap-8 items-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(201,162,39,0.2),transparent_40%)]" />
            <div className="relative z-10">
              <p className="eyebrow">Visit / enquire</p>
              <div className="gold-rule mt-4 mb-5" />
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight">
                Let&apos;s discuss your next façade
              </h2>
              <p className="mt-4 text-white/70">
                Share drawings, site photos, or a brief—we will respond with clear next steps.
              </p>
            </div>
            <div className="relative z-10 space-y-4 text-sm">
              <p className="flex items-start gap-3 text-white/85">
                <FaMapMarkerAlt className="text-brand-gold mt-1" />
                {aboutUsData?.address || "49 Windsor Close, Maitland"}, Cape Town
              </p>
              <p className="flex items-center gap-3 text-white/85">
                <FaPhoneAlt className="text-brand-gold" />
                <a href={`tel:${aboutUsData?.phone || "+27734260258"}`} className="hover:text-brand-gold-light">
                  {aboutUsData?.phone || "+27 73 426 0258"}
                </a>
              </p>
              <p className="flex items-center gap-3 text-white/85">
                <FaEnvelope className="text-brand-gold" />
                <a
                  href={`mailto:${aboutUsData?.email || "info@familycladding.co.za"}`}
                  className="hover:text-brand-gold-light"
                >
                  {aboutUsData?.email || "info@familycladding.co.za"}
                </a>
              </p>
              <div className="pt-2">
                <Link href="/contact" className="btn-accent">
                  Contact Family Cladding
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
