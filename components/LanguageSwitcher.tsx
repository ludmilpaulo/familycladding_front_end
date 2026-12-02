"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { locales, type AppLocale } from "@/i18n/routing";

const LABELS: Record<AppLocale, string> = {
  en: "EN",
  pt: "PT",
  fr: "FR",
  es: "ES",
};

export default function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className={`inline-flex items-center gap-1 ${className}`} role="group" aria-label="Language">
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => {
            document.cookie = `NEXT_LOCALE=${code};path=/;max-age=31536000`;
            router.replace(pathname, { locale: code });
          }}
          className={`px-2 py-1 text-[11px] tracking-[0.12em] uppercase border transition-colors ${
            locale === code
              ? "border-brand-gold text-brand-gold bg-brand-gold/10"
              : "border-white/20 text-white/70 hover:border-brand-gold/50 hover:text-white"
          }`}
          aria-pressed={locale === code}
        >
          {LABELS[code]}
        </button>
      ))}
    </div>
  );
}
