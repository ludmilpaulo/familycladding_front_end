import { Link } from "@/i18n/routing";
import {
  FaEnvelope,
  FaLock,
  FaShieldAlt,
  FaUserCheck,
  FaDatabase,
  FaHandshake,
} from "react-icons/fa";

const principles = [
  {
    icon: FaShieldAlt,
    title: "Purpose-limited",
    text: "We use your details only to respond to enquiries and deliver cladding services you request.",
  },
  {
    icon: FaLock,
    title: "Access-controlled",
    text: "Personal information is limited to team members who need it for project communication.",
  },
  {
    icon: FaHandshake,
    title: "Never sold",
    text: "We do not sell, rent, or trade personal data to third parties for marketing lists.",
  },
];

const sections = [
  {
    id: "collect",
    title: "Information we collect",
    body: [
      "When you contact us, request a quote, leave a testimonial, or correspond about a project or invoice, we may collect your name, email address, phone number, company name, site address, and the project details you choose to share.",
      "Technical data such as browser type, device information, and approximate location may be collected automatically through standard website analytics or hosting logs to keep the site secure and reliable.",
    ],
  },
  {
    id: "use",
    title: "How we use your information",
    body: [
      "We use submitted information to respond to enquiries, prepare quotations, coordinate site visits, manage project communication, and issue invoices as agreed.",
      "We may also use contact details to follow up on an open enquiry or provide updates related to a live project you are involved in.",
    ],
  },
  {
    id: "sharing",
    title: "Sharing and disclosure",
    body: [
      "We do not sell personal data. Information may be shared with trusted service providers who support our operations—such as email hosting, invoicing tools, or website hosting—only as needed to deliver the service.",
      "We may disclose information if required by law, regulation, or a valid legal process, or to protect the rights, safety, and property of Family Cladding, our clients, or the public.",
    ],
  },
  {
    id: "retention",
    title: "Retention and security",
    body: [
      "We retain enquiry and project records for as long as reasonably needed to complete the engagement, meet accounting or legal obligations, and resolve follow-up questions.",
      "We take practical administrative and technical steps to protect personal information against loss, misuse, and unauthorised access. No method of transmission over the internet is completely secure, and we encourage careful sharing of sensitive documents.",
    ],
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: [
      "You may request access to the personal information we hold about you, ask us to correct inaccurate details, or request deletion where we no longer need the information for a lawful purpose.",
      "Where South African data-protection law (including POPIA) applies, you may also lodge a complaint with the Information Regulator if you believe your rights have not been respected.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and site technology",
    body: [
      "Our website may use essential cookies or similar technologies required for basic functionality, security, and performance. Analytics tools, if used, help us understand how visitors navigate the site so we can improve clarity and content.",
      "You can control cookies through your browser settings. Disabling certain cookies may affect site features.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_12%,rgba(201,162,39,0.22),transparent_42%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Trust & transparency</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Privacy Policy
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Clear guidance on how Family Cladding handles personal information across enquiries,
            quotations, and project communication—from Cape Town and worldwide.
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
              <p className="eyebrow">Our commitment</p>
              <div className="gold-rule mt-3 mb-5" />
              <ul className="space-y-5">
                {principles.map((item) => (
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
                <p className="eyebrow">Privacy contact</p>
                <div className="gold-rule mt-3 mb-4" />
                <p className="text-white/75 text-sm leading-relaxed">
                  Questions about this policy or a data request? Reach our studio team directly.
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
                  <Link href="/terms" className="btn-secondary">
                    Terms of service
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-8 shadow-soft">
              <div className="flex items-start gap-3">
                <span className="h-10 w-10 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                  <FaUserCheck className="text-sm" />
                </span>
                <div>
                  <h2 className="font-display text-3xl text-brand-ink">Who we are</h2>
                  <div className="gold-rule mt-3 mb-4" />
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    Family Cladding is a cladding and façade craftsmanship studio based at 49 Windsor
                    Close, Maitland, Cape Town, South Africa. This policy explains how we handle
                    personal information when you use our website or engage with us about a project.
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
                    <p key={paragraph.slice(0, 48)} className="text-[var(--text-secondary)] leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            ))}

            <div className="rounded-sm bg-white border border-[var(--border-soft)] p-6 md:p-8 shadow-soft">
              <div className="flex items-start gap-3">
                <span className="h-10 w-10 rounded-sm bg-brand-black text-brand-gold flex items-center justify-center flex-shrink-0">
                  <FaDatabase className="text-sm" />
                </span>
                <div>
                  <h2 className="font-display text-3xl text-brand-ink">Policy updates</h2>
                  <div className="gold-rule mt-3 mb-4" />
                  <p className="text-[var(--text-secondary)] leading-relaxed">
                    We may update this Privacy Policy to reflect changes in our practices, technology,
                    or legal requirements. The “Last updated” date at the top of this page will change
                    when revisions are published. Continued use of the website after an update means
                    you acknowledge the revised policy.
                  </p>
                  <p className="mt-4 text-[var(--text-secondary)] leading-relaxed">
                    For project terms, invoicing, and website use conditions, please also review our{" "}
                    <Link href="/terms" className="text-brand-gold-deep font-semibold hover:underline">
                      Terms of Service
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
