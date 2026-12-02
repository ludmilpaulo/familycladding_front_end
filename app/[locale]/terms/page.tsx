import { Link } from "@/i18n/routing";
import {
  FaBalanceScale,
  FaClipboardCheck,
  FaEnvelope,
  FaFileInvoiceDollar,
  FaHardHat,
  FaGlobe,
} from "react-icons/fa";

const highlights = [
  {
    icon: FaGlobe,
    title: "Website use",
    text: "Site content is for information. Quotes and project terms are confirmed in writing.",
  },
  {
    icon: FaClipboardCheck,
    title: "Accurate briefs",
    text: "Provide clear, truthful project details so we can advise materials and programme properly.",
  },
  {
    icon: FaFileInvoiceDollar,
    title: "Written confirmation",
    text: "Scope, pricing, VAT treatment, and timelines take effect once agreed in writing.",
  },
];

const sections = [
  {
    id: "acceptance",
    title: "Acceptance of these terms",
    body: [
      "By accessing the Family Cladding website, submitting a contact or quote form, or engaging us for cladding work, you agree to these Terms of Service and our Privacy Policy.",
      "If you do not agree, please do not use the website or submit personal or project information through our forms.",
    ],
  },
  {
    id: "website",
    title: "Website content and use",
    body: [
      "Website content—including project imagery, service descriptions, and general guidance—is provided for informational purposes. It does not automatically create a binding construction contract.",
      "You agree not to misuse the site, attempt unauthorised access, scrape content at scale, or submit false, abusive, or unlawful information through our forms.",
    ],
  },
  {
    id: "quotes",
    title: "Enquiries and quotations",
    body: [
      "Quotations are based on the information you provide, including drawings, site photos, measurements, access notes, and preferred materials. Incomplete or inaccurate briefs may affect pricing and programme.",
      "Unless stated otherwise in writing, quotes are estimates and remain open for a limited period. A quotation becomes a firm engagement only when both parties confirm acceptance in writing.",
    ],
  },
  {
    id: "projects",
    title: "Project scope and delivery",
    body: [
      "Project scope, materials, detailing, responsibilities, and timelines will be set out in written correspondence, quotes, or contracts issued for the engagement.",
      "Site conditions, client decisions, weather, supply lead times, and third-party dependencies may affect programme. We will communicate material changes as promptly as practical.",
      "Clients are responsible for providing reasonable site access, required approvals where applicable, and timely decisions so work can proceed safely and efficiently.",
    ],
  },
  {
    id: "payment",
    title: "Pricing, invoices, and VAT",
    body: [
      "Fees, deposits, payment milestones, and currency are as stated in the accepted quote or invoice correspondence.",
      "Invoices may be issued with or without VAT as agreed for the engagement. Please review each invoice carefully and raise queries promptly.",
      "Late payment may delay scheduled work or the release of documentation. Interest or recovery costs may apply where permitted by law and agreed in writing.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: [
      "Family Cladding owns or licenses the branding, text, photographs, and design assets on this website. You may not copy, republish, or commercially reuse site content without prior written consent.",
      "Project photographs may be used in our portfolio and marketing unless a confidentiality arrangement is agreed in writing before work begins.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: [
      "To the fullest extent permitted by law, Family Cladding is not liable for indirect, incidental, or consequential losses arising from website use or reliance on general website content.",
      "For contracted project work, liability is governed by the written project terms. Nothing in these website terms excludes liability that cannot lawfully be excluded.",
    ],
  },
  {
    id: "law",
    title: "Governing law",
    body: [
      "These Terms of Service are governed by the laws of South Africa. Disputes arising from website use or engagements with Family Cladding will be subject to the exclusive jurisdiction of the South African courts, unless another forum is agreed in a project contract.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(201,162,39,0.22),transparent_42%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Clear engagement terms</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Terms of Service
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Professional terms for using our website, requesting quotations, and engaging Family
            Cladding on residential and commercial façade work.
          </p>
          <p className="mt-6 text-sm text-brand-gold/90 tracking-wide uppercase">
            Last updated · December 2026
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-7 shadow-soft">
              <p className="eyebrow">At a glance</p>
              <div className="gold-rule mt-3 mb-5" />
              <ul className="space-y-5">
                {highlights.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="mt-0.5 h-9 w-9 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                      <item.icon className="text-sm" />
                    </span>
                    <div>
                      <p className="font-semibold text-brand-ink">{item.title}</p>
                      <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm bg-brand-black text-white p-6 relative overflow-hidden shadow-soft">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(201,162,39,0.2),transparent_45%)]" />
              <div className="relative z-10">
                <p className="eyebrow">Contract queries</p>
                <div className="gold-rule mt-3 mb-4" />
                <p className="text-white/75 text-sm leading-relaxed">
                  Need clarification on a quote, invoice, or project agreement? Contact the studio.
                </p>
                <a
                  href="mailto:info@familycladding.co.za"
                  className="mt-5 inline-flex items-center gap-2 text-brand-gold hover:text-white transition-colors font-semibold"
                >
                  <FaEnvelope className="text-sm" />
                  info@familycladding.co.za
                </a>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/contact" className="btn-accent">
                    Contact studio
                  </Link>
                  <Link href="/privacy" className="btn-secondary">
                    Privacy policy
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-8 shadow-soft">
              <div className="flex items-start gap-3">
                <span className="h-10 w-10 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                  <FaBalanceScale className="text-sm" />
                </span>
                <div>
                  <h2 className="font-display text-3xl text-brand-ink">Working with Family Cladding</h2>
                  <div className="gold-rule mt-3 mb-4" />
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    Family Cladding is a cladding and façade craftsmanship studio based at 49 Windsor
                    Close, Maitland, Cape Town, South Africa. These terms cover website use and the
                    general framework for quotations and project engagements. Specific project
                    contracts may add or refine these terms in writing.
                  </p>
                </div>
              </div>
            </div>

            {sections.map((section, index) => (
              <article
                key={section.id}
                id={section.id}
                className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-8 shadow-soft"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-semibold tracking-[0.14em] uppercase text-brand-gold-deep">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="h-px flex-1 bg-[var(--border-soft)]" />
                </div>
                <h2 className="font-display text-3xl text-brand-ink">{section.title}</h2>
                <div className="gold-rule mt-3 mb-5" />
                <div className="space-y-4">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 48)}
                      className="text-[var(--text-secondary)] leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            ))}

            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-8 shadow-soft">
              <div className="flex items-start gap-3">
                <span className="h-10 w-10 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                  <FaHardHat className="text-sm" />
                </span>
                <div>
                  <h2 className="font-display text-3xl text-brand-ink">Updates to these terms</h2>
                  <div className="gold-rule mt-3 mb-4" />
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    We may revise these Terms of Service to reflect changes in our services, website,
                    or legal requirements. The “Last updated” date above will change when revisions
                    are published. Continued use of the website after an update means you accept the
                    revised terms.
                  </p>
                  <p className="mt-4 text-[var(--text-secondary)] leading-relaxed">
                    For details on how we handle personal information, please review our{" "}
                    <Link
                      href="/privacy"
                      className="text-brand-gold-deep font-semibold hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
