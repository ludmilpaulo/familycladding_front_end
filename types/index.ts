// types/index.ts
export interface Service {
    id: number;
    title: string;
    logo: string;
    description: string;
    price: number;
    slug?: string;
    seo_title?: string;
    meta_description?: string;
    focus_keyword?: string;
    related_keywords?: string;
    og_image?: string | null;
    canonical_url?: string;
    robots_index?: boolean;
    robots_follow?: boolean;
    locale_status?: Record<string, string>;
    locale_seo?: Record<string, { seo_title?: string; meta_description?: string }>;
    updated_at?: string;
  }
 

// types.ts

// Define a type for project images
interface ProjectImage {
  image: string; // URL to the image
}

// Define a type for projects
interface Project {
  id: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  pictures: ProjectImage[];
  category?: string;
  slug?: string;
  seo_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  og_image?: string | null;
  robots_index?: boolean;
  locale_status?: Record<string, string>;
  updated_at?: string;
}

export type { Project, ProjectImage };


export interface ContactFormData {
    subject : string;
    name: string;
    email: string;
    company: string;
    address: string;
    phone : string;
    message: string;
}

export interface WhyChooseUsData {
  title: string;
  content: string;
}

export interface TeamMemberData {
  id : number;
  name: string;
  title: string;
  bio: string;
  image: string;
  github?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  instagram?: string;
}

export interface AboutUsData {
  title: string;
  logo: string;
  backgroundImage: string;
  about: string;
  born_date: string;
  address: string;
  phone: string;
  email: string;
  whatsapp?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  instagram?: string;
}
