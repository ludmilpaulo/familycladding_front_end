import { SITE_NAME, SITE_URL } from "./config";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    name: SITE_NAME,
    description:
      "Premium natural stone cladding, gabions, and construction services based in Cape Town, serving South Africa and international clients.",
    url: SITE_URL,
    logo: `${SITE_URL}/og/og-default.jpg`,
    image: `${SITE_URL}/og/og-default.jpg`,
    telephone: "+27-73-426-0258",
    email: "info@familycladding.co.za",
    address: {
      "@type": "PostalAddress",
      streetAddress: "49 Windsor Close",
      addressLocality: "Maitland",
      addressRegion: "Western Cape",
      addressCountry: "ZA",
      postalCode: "7405",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -33.9249,
      longitude: 18.4241,
    },
    areaServed: [
      { "@type": "Country", name: "South Africa" },
      { "@type": "Place", name: "Worldwide" },
    ],
    sameAs: [
      "https://www.facebook.com/Family-cladding-102039211668467",
      "https://www.instagram.com/familly_cladding/",
      "https://twitter.com/CladdingFamily",
    ],
    knowsAbout: [
      "Stone cladding",
      "Natural stone building",
      "Gabions",
      "Dry pack",
      "Timber cladding",
      "Brick cladding",
      "Slate cladding",
    ],
    priceRange: "$$",
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: ["en", "pt", "fr", "es"],
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

export function breadcrumbSchema(
  items: { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function webPageSchema(input: {
  name: string;
  description: string;
  url: string;
  locale?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.name,
    description: input.description,
    url: input.url,
    inLanguage: input.locale || "en",
    isPartOf: { "@type": "WebSite", url: SITE_URL, name: SITE_NAME },
  };
}

export function serviceSchema(input: {
  name: string;
  description: string;
  url: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image,
    provider: {
      "@type": "LocalBusiness",
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: ["ZA", "Worldwide"],
  };
}

export function faqPageSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function blogPostingSchema(input: {
  title: string;
  description: string;
  url: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    url: input.url,
    image: input.image,
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    author: {
      "@type": "Person",
      name: input.authorName || SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/og/og-default.jpg`,
      },
    },
    mainEntityOfPage: input.url,
  };
}
