"use client";

import React, { useMemo, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link } from "@/i18n/routing";
import { mediaUrl } from "@/lib/config";
import CmsImage from "@/components/CmsImage";

interface Picture {
  image: string;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  pictures: Picture[];
  category?: string;
  slug?: string;
}

interface ProjectCardProps {
  project: Project;
}

const safeFormat = (value?: string) => {
  if (!value) return null;
  const parsed = parseISO(value);
  if (!isValid(parsed)) return null;
  return format(parsed, "MMM yyyy");
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const images = useMemo(
    () =>
      (project.pictures || [])
        .map((p) => mediaUrl(p.image))
        .filter(Boolean),
    [project.pictures]
  );
  const [index, setIndex] = useState(0);
  const current = images[index] || images[0];
  const start = safeFormat(project.start_date);
  const end = safeFormat(project.end_date);

  const description =
    project.description?.length > 130
      ? `${project.description.slice(0, 130).trim()}…`
      : project.description;

  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setIndex((i) => (i + 1) % images.length);

  const detailHref = project.slug ? `/projects/${project.slug}` : "/projects";

  return (
    <article className="group h-full flex flex-col overflow-hidden rounded-sm border border-[var(--border-soft)] bg-white shadow-soft">
      <div className="relative h-64 sm:h-72 bg-neutral-200 overflow-hidden">
        {current ? (
          <CmsImage
            src={current}
            alt={project.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-brand-black flex items-center justify-center text-brand-gold text-sm tracking-wide">
            Image coming soon
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={prev}
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-9 sm:w-9 rounded-sm bg-black/55 text-white opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:bg-brand-gold hover:text-black transition-all flex items-center justify-center"
            >
              <FaChevronLeft className="text-xs" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={next}
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-9 sm:w-9 rounded-sm bg-black/55 text-white opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:bg-brand-gold hover:text-black transition-all flex items-center justify-center"
            >
              <FaChevronRight className="text-xs" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show image ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? "w-5 bg-brand-gold" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute top-3 left-3">
          <span className="inline-flex px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] font-semibold bg-brand-black/85 text-brand-gold border border-brand-gold/40">
            {project.category || "Cladding"}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display text-2xl text-brand-ink leading-tight group-hover:text-brand-gold-deep transition-colors">
          <Link href={detailHref}>{project.name}</Link>
        </h3>
        <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
          {description}
        </p>
        {(start || end) && (
          <p className="mt-4 text-xs uppercase tracking-wide text-brand-gold-deep font-semibold">
            {start || "—"}
            {end ? ` — ${end}` : ""}
          </p>
        )}
        <Link
          href={detailHref}
          className="mt-4 text-sm font-semibold text-brand-ink hover:text-brand-gold-deep"
        >
          View project →
        </Link>
      </div>
      <div className="h-1 bg-gold-gradient scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
    </article>
  );
};

export default ProjectCard;
