import { Link } from "@/i18n/routing";
import { absoluteUrl } from "@/lib/seo/canonical";
import { breadcrumbSchema } from "@/lib/seo/jsonld";
import JsonLd from "./JsonLd";

export type Crumb = { label: string; href?: string };

export default function Breadcrumbs({
  locale,
  items,
}: {
  locale: string;
  items: Crumb[];
}) {
  const schema = breadcrumbSchema(
    items.map((item) => ({
      name: item.label,
      url: absoluteUrl(locale, item.href || ""),
    })),
  );

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Breadcrumb" className="text-sm text-[var(--text-secondary)] mb-6">
        <ol className="flex flex-wrap items-center gap-2">
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {item.href && index < items.length - 1 ? (
                <Link href={item.href} className="hover:text-brand-gold-deep transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className="text-brand-ink font-medium" aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
