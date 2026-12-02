import { Link } from "@/i18n/routing";

export default function NotFound() {
  return (
    <div className="bg-stone-sheen min-h-screen flex items-center">
      <div className="container-custom py-28 text-center">
        <p className="eyebrow">404</p>
        <div className="gold-rule mx-auto mt-4 mb-5" />
        <h1 className="font-display text-4xl sm:text-5xl text-brand-ink">Page not found</h1>
        <p className="mt-4 text-[var(--text-secondary)] max-w-lg mx-auto">
          The page you requested is unavailable. It may have moved—try our services or contact pages.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <Link href="/" className="btn-accent">
            Home
          </Link>
          <Link href="/services" className="btn-secondary">
            Services
          </Link>
          <Link href="/contact" className="btn-secondary">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
