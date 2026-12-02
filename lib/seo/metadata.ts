import type { Metadata } from "next";
import {
  DEFAULT_OG_IMAGE,
  isIndexingEnabled,
  LOCALE_TO_OG,
  SITE_NAME,
  SITE_URL,
  type SeoLocale,
} from "./config";
import { absoluteUrl, hreflangAlternates, normalizeLocale } from "./canonical";

export type PageSeoInput = {
  locale?: string;
  path?: string;
  title: string;
  description: string;
  image?: string | null;
  keywords?: string[];
  index?: boolean;
  follow?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
};

export function buildPageMetadata(input: PageSeoInput): Metadata {
  const locale = normalizeLocale(input.locale);
  const path = input.path || "";
  const url = absoluteUrl(locale, path);
  const image = input.image || DEFAULT_OG_IMAGE;
  const indexing = isIndexingEnabled() && (input.index ?? true);
  const follow = input.follow ?? true;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: input.path === undefined ? url : absoluteUrl(locale, path),
      languages: hreflangAlternates(path),
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: SITE_NAME,
      locale: LOCALE_TO_OG[locale as SeoLocale],
      type: input.type || "website",
      images: [
        {
          url: image.startsWith("http") ? image : image,
          width: 1200,
          height: 630,
          alt: input.title,
        },
      ],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image],
    },
    robots: {
      index: indexing,
      follow: follow && indexing,
      googleBot: {
        index: indexing,
        follow: follow && indexing,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    authors: input.authors?.map((name) => ({ name })),
  };
}

export const staticPageCopy: Record<
  string,
  Record<SeoLocale, { title: string; description: string; keywords?: string[] }>
> = {
  home: {
    en: {
      title: "Premium Stone Cladding & Construction Worldwide",
      description:
        "Family Cladding delivers premium stone cladding, gabions, tiling and façade craftsmanship from Cape Town across South Africa and international projects. Request a quote today.",
      keywords: ["stone cladding", "Cape Town construction", "natural stone façade"],
    },
    pt: {
      title: "Revestimento em Pedra Premium e Construção",
      description:
        "A Family Cladding oferece revestimentos em pedra natural, gabiões e fachadas de excelência a partir da Cidade do Cabo para projetos na África do Sul e no mundo.",
    },
    fr: {
      title: "Revêtement en Pierre Premium & Construction",
      description:
        "Family Cladding réalise des revêtements en pierre naturelle, gabions et façades d’exception depuis Le Cap pour l’Afrique du Sud et l’international.",
    },
    es: {
      title: "Revestimiento en Piedra Premium y Construcción",
      description:
        "Family Cladding ofrece revestimientos en piedra natural, gaviones y fachadas de calidad desde Ciudad del Cabo para Sudáfrica y proyectos internacionales.",
    },
  },
  about: {
    en: {
      title: "About Family Cladding | Stone Craftsmanship",
      description:
        "Meet the Cape Town cladding specialists behind premium natural stone, timber, brick and slate façades for residential and commercial clients worldwide.",
    },
    pt: {
      title: "Sobre a Family Cladding",
      description:
        "Conheça os especialistas em revestimentos da Cidade do Cabo por trás de fachadas em pedra natural, madeira, tijolo e ardósia.",
    },
    fr: {
      title: "À propos de Family Cladding",
      description:
        "Découvrez les spécialistes du revêtement au Cap, experts en façades en pierre naturelle, bois, brique et ardoise.",
    },
    es: {
      title: "Sobre Family Cladding",
      description:
        "Conozca a los especialistas en revestimientos de Ciudad del Cabo detrás de fachadas en piedra natural, madera, ladrillo y pizarra.",
    },
  },
  services: {
    en: {
      title: "Cladding Services | Stone, Timber, Brick & Slate",
      description:
        "Explore Family Cladding services: natural stone, dry pack, timber, brick, slate and specialist façade installation for lasting elevations.",
    },
    pt: {
      title: "Serviços de Revestimento",
      description:
        "Serviços Family Cladding: pedra natural, dry pack, madeira, tijolo, ardósia e instalação especializada de fachadas.",
    },
    fr: {
      title: "Services de Revêtement",
      description:
        "Services Family Cladding : pierre naturelle, dry pack, bois, brique, ardoise et pose spécialisée de façades.",
    },
    es: {
      title: "Servicios de Revestimiento",
      description:
        "Servicios Family Cladding: piedra natural, dry pack, madera, ladrillo, pizarra e instalación especializada de fachadas.",
    },
  },
  projects: {
    en: {
      title: "Project Gallery | Completed Stone Façades",
      description:
        "Browse completed Family Cladding projects showcasing natural stone façades, detailing and craftsmanship across residential and commercial sites.",
    },
    pt: {
      title: "Galeria de Projetos",
      description:
        "Veja projetos concluídos da Family Cladding com fachadas em pedra natural e acabamentos de excelência.",
    },
    fr: {
      title: "Galerie de Projets",
      description:
        "Découvrez les projets Family Cladding : façades en pierre naturelle et détails d’exception.",
    },
    es: {
      title: "Galería de Proyectos",
      description:
        "Explore proyectos de Family Cladding con fachadas en piedra natural y detalles de alta calidad.",
    },
  },
  contact: {
    en: {
      title: "Contact & Quote Request | Family Cladding",
      description:
        "Request a cladding quote from Family Cladding. Share drawings, site photos and material preferences for Cape Town, South Africa and international projects.",
    },
    pt: {
      title: "Contacto e Orçamento",
      description:
        "Peça um orçamento de revestimento à Family Cladding. Envie desenhos, fotos da obra e preferências de materiais.",
    },
    fr: {
      title: "Contact & Devis",
      description:
        "Demandez un devis de revêtement à Family Cladding. Envoyez plans, photos de chantier et préférences de matériaux.",
    },
    es: {
      title: "Contacto y Presupuesto",
      description:
        "Solicite un presupuesto de revestimiento a Family Cladding. Envíe planos, fotos de obra y preferencias de materiales.",
    },
  },
  faq: {
    en: {
      title: "FAQ | Cladding Quotes, Timelines & Materials",
      description:
        "Answers about Family Cladding services, quotations, timelines, materials and how we work with clients in Cape Town and beyond.",
    },
    pt: {
      title: "Perguntas Frequentes",
      description:
        "Respostas sobre serviços, orçamentos, prazos e materiais da Family Cladding.",
    },
    fr: {
      title: "FAQ Revêtement",
      description:
        "Réponses sur les services, devis, délais et matériaux Family Cladding.",
    },
    es: {
      title: "Preguntas Frecuentes",
      description:
        "Respuestas sobre servicios, presupuestos, plazos y materiales de Family Cladding.",
    },
  },
  blog: {
    en: {
      title: "Insights | Stone Cladding & Façade Guides",
      description:
        "Practical guides on stone cladding, façade materials, detailing and project planning from the Family Cladding team.",
    },
    pt: {
      title: "Artigos | Revestimentos e Fachadas",
      description:
        "Guias práticos sobre revestimentos em pedra, materiais de fachada e planeamento de projetos.",
    },
    fr: {
      title: "Articles | Revêtements & Façades",
      description:
        "Guides pratiques sur le revêtement en pierre, les matériaux de façade et la planification de projets.",
    },
    es: {
      title: "Artículos | Revestimientos y Fachadas",
      description:
        "Guías prácticas sobre revestimiento en piedra, materiales de fachada y planificación de proyectos.",
    },
  },
  privacy: {
    en: {
      title: "Privacy Policy",
      description: "How Family Cladding collects, uses and protects personal information.",
    },
    pt: {
      title: "Política de Privacidade",
      description: "Como a Family Cladding recolhe, utiliza e protege informações pessoais.",
    },
    fr: {
      title: "Politique de Confidentialité",
      description: "Comment Family Cladding collecte, utilise et protège les données personnelles.",
    },
    es: {
      title: "Política de Privacidad",
      description: "Cómo Family Cladding recopila, utiliza y protege la información personal.",
    },
  },
  terms: {
    en: {
      title: "Terms of Service",
      description: "Terms governing use of the Family Cladding website and related services.",
    },
    pt: {
      title: "Termos de Serviço",
      description: "Termos que regem o uso do site e serviços da Family Cladding.",
    },
    fr: {
      title: "Conditions d’Utilisation",
      description: "Conditions régissant l’utilisation du site et des services Family Cladding.",
    },
    es: {
      title: "Términos de Servicio",
      description: "Términos que rigen el uso del sitio y los servicios de Family Cladding.",
    },
  },
  review: {
    en: {
      title: "Leave a Review",
      description: "Share your experience working with Family Cladding.",
    },
    pt: {
      title: "Deixar uma Avaliação",
      description: "Partilhe a sua experiência com a Family Cladding.",
    },
    fr: {
      title: "Laisser un Avis",
      description: "Partagez votre expérience avec Family Cladding.",
    },
    es: {
      title: "Dejar una Reseña",
      description: "Comparta su experiencia con Family Cladding.",
    },
  },
};
