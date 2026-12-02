"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import ProjectCard from "@/components/ProjectCard";
import { fetchProjects } from "@/useAPI/fetchData";
import { Project } from "@/types";

const inferCategory = (project: Project) => {
  if (project.category) return project.category;
  const name = project.name.toLowerCase();
  const body = `${project.name} ${project.description}`.toLowerCase();

  // Prefer the project title so description keywords don't mis-tag cards.
  if (name.includes("timber")) return "Timber";
  if (name.includes("slate")) return "Slate";
  if (name.includes("brick")) return "Brick";
  if (name.includes("dry pack") || name.includes("dry-pack")) return "Dry pack";
  if (name.includes("commercial")) return "Commercial";
  if (name.includes("stone")) return "Stone";

  if (body.includes("timber")) return "Timber";
  if (body.includes("slate")) return "Slate";
  if (body.includes("brick")) return "Brick";
  if (body.includes("dry pack") || body.includes("dry-pack")) return "Dry pack";
  if (body.includes("commercial")) return "Commercial";
  if (body.includes("stone") || body.includes("cladding")) return "Stone";
  return "Featured";
};

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchProjects();
        setProjects(data);
      } catch (err) {
        console.error(err);
        setError("Unable to load projects right now.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const enriched = useMemo(
    () =>
      projects.map((project) => ({
        ...project,
        category: inferCategory(project),
      })),
    [projects]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(enriched.map((p) => p.category).filter(Boolean)));
    return ["all", ...unique];
  }, [enriched]);

  const filtered =
    filter === "all" ? enriched : enriched.filter((project) => project.category === filter);

  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(201,162,39,0.22),transparent_40%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Portfolio</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Project gallery
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Completed stone cladding and façade work—detailing, durability, and architecture-ready
            finishes across residential and commercial sites.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-accent">
              Discuss a similar project
            </Link>
            <Link href="/services" className="btn-secondary">
              View services
            </Link>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <p className="eyebrow">Selected work</p>
              <div className="gold-rule mt-3 mb-3" />
              <h2 className="font-display text-3xl sm:text-4xl text-brand-ink">
                {loading ? "Loading projects…" : `${filtered.length} project${filtered.length === 1 ? "" : "s"}`}
              </h2>
            </div>
            <div className="mobile-scroll-x md:flex md:flex-wrap md:overflow-visible md:pb-0 md:mx-0 md:px-0">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter(category)}
                  className={`px-4 py-2.5 text-sm rounded-sm border transition-colors whitespace-nowrap ${
                    filter === category
                      ? "bg-brand-black text-brand-gold border-brand-black"
                      : "bg-white text-neutral-700 border-[var(--border-soft)] hover:border-brand-gold"
                  }`}
                >
                  {category === "all" ? "All projects" : category}
                </button>
              ))}
            </div>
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

          {!loading && !error && filtered.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ProjectCard project={project} />
                </motion.div>
              ))}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="rounded-sm border border-[var(--border-soft)] bg-white p-10 text-center shadow-soft">
              <p className="font-display text-3xl text-brand-ink">No projects in this filter yet</p>
              <p className="mt-3 text-[var(--text-secondary)] max-w-lg mx-auto">
                Try another category, or contact us to discuss a cladding brief for your site.
              </p>
              <Link href="/contact" className="btn-accent inline-flex mt-6">
                Request a quote
              </Link>
            </div>
          )}

          <div className="mt-16 rounded-sm bg-brand-black text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_20%,rgba(201,162,39,0.2),transparent_40%)]" />
            <div className="relative z-10">
              <p className="eyebrow">Next project</p>
              <div className="gold-rule mt-3 mb-4" />
              <h3 className="font-display text-3xl tracking-tight">
                Want a façade with this level of finish?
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

export default ProjectsPage;
