import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import SiteChrome from "@/components/SiteChrome";
import Analytics from "@/components/seo/Analytics";
import JsonLd from "@/components/seo/JsonLd";
import { routing, type AppLocale } from "@/i18n/routing";
import { LOCALE_HTML_LANG } from "@/lib/seo/config";
import { organizationSchema, websiteSchema } from "@/lib/seo/jsonld";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }> | { locale: string };
}) {
  const resolved = await Promise.resolve(params);
  const locale = resolved.locale as AppLocale;
  if (!routing.locales.includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <div lang={LOCALE_HTML_LANG[locale] || locale}>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <Analytics />
        <SiteChrome>{children}</SiteChrome>
      </div>
    </NextIntlClientProvider>
  );
}
