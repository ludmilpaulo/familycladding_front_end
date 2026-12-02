import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import FaqClient from "./FaqClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildPageMetadata, staticPageCopy } from "@/lib/seo/metadata";
import { normalizeLocale } from "@/lib/seo/canonical";
import { faqPageSchema } from "@/lib/seo/jsonld";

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}): Promise<Metadata> {
  const { locale: raw } = await Promise.resolve(params);
  const locale = normalizeLocale(raw);
  const copy = staticPageCopy.faq[locale];
  return buildPageMetadata({
    locale,
    path: "/faq",
    title: copy.title,
    description: copy.description,
  });
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const { locale } = await Promise.resolve(params);
  setRequestLocale(locale);
  return (
    <>
      <JsonLd data={faqPageSchema(faqs)} />
      <FaqClient />
    </>
  );
}
