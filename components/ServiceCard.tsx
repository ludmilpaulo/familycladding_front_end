"use client";

import { FC, useMemo } from "react";
import { FaArrowRight } from "react-icons/fa";
import { Link } from "@/i18n/routing";
import { Service } from "@/types";
import { mediaUrl } from "@/lib/config";
import CmsImage from "@/components/CmsImage";

import { displayServiceTitle } from "@/lib/services/display";

export { displayServiceTitle };

const BLURBS: Record<string, string> = {
  tiling:
    "Precision tiling and façade finishes for durable, clean detailing on residential and commercial elevations.",
  "dry pack":
    "Specialist dry-pack stonework that builds texture, structure, and lasting architectural character.",
  timber:
    "Warm timber cladding with refined lines, weather performance, and carefully detailed junctions.",
  stone:
    "Natural stone cladding selected for colour, durability, and architecture-ready façade presence.",
  slate:
    "Premium slate accents that add depth, contrast, and a refined finish to modern elevations.",
  brick:
    "Classic brick cladding compositions balanced with contemporary stone and façade detailing.",
};

const toPlainText = (html: string) => {
  if (typeof window === "undefined") {
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const el = document.createElement("div");
  el.innerHTML = html;
  return (el.textContent || "").replace(/\s+/g, " ").trim();
};

export const serviceBlurb = (service: Service) => {
  const key = (service.title || "").trim().toLowerCase();
  const mappedKey = key === "tilling" ? "tiling" : key === "bricks" ? "brick" : key;
  if (BLURBS[mappedKey]) return BLURBS[mappedKey];
  const plain = toPlainText(service.description || "");
  return plain.length > 120 ? `${plain.slice(0, 120).trim()}…` : plain;
};

interface ServiceCardProps {
  service: Service;
}

const ServiceCard: FC<ServiceCardProps> = ({ service }) => {
  const title = displayServiceTitle(service.title);
  const description = useMemo(() => serviceBlurb(service), [service]);
  const image = mediaUrl(service.logo);

  return (
    <article className="group h-full flex flex-col overflow-hidden rounded-sm border border-[var(--border-soft)] bg-white shadow-soft">
      <Link
        href={service.slug ? `/services/${service.slug}` : `/services`}
        className="flex h-full flex-col"
      >
        <div className="relative h-56 sm:h-60 overflow-hidden bg-neutral-200">
          {image ? (
            <CmsImage
              src={image}
              alt={title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width:768px) 100vw, 33vw"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          <div className="absolute top-3 left-3">
            <span className="inline-flex px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] font-semibold bg-brand-black/85 text-brand-gold border border-brand-gold/40">
              Service
            </span>
          </div>
          {service.price ? (
            <div className="absolute top-3 right-3 bg-gold-gradient text-neutral-950 px-3 py-1 text-xs font-semibold">
              From R{service.price}
            </div>
          ) : null}
        </div>

        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-display text-2xl text-brand-ink leading-tight group-hover:text-brand-gold-deep transition-colors">
            {title}
          </h3>
          <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed flex-1">
            {description}
          </p>
          <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-ink">
            <span>View service</span>
            <FaArrowRight className="w-3 h-3 text-brand-gold transition-transform group-hover:translate-x-1" />
          </div>
        </div>
        <div className="h-1 bg-gold-gradient scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
      </Link>
    </article>
  );
};

export default ServiceCard;
