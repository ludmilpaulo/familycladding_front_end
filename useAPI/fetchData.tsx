export { baseAPI, mediaUrl } from "@/lib/config";
import { baseAPI, unwrapList } from "@/lib/config";
import { withCmsFallback, withCmsFallbackOne } from "@/lib/cmsFallback";

import axios from "axios";
import { ContactFormData, Service, TeamMemberData, WhyChooseUsData } from "@/types";

import { Project } from "@/types";

export const fetchServices = async (): Promise<Service[]> =>
  withCmsFallback<Service>("services", async () => {
    const res = await fetch(`${baseAPI}/service/services/`);
    if (!res.ok) throw new Error("Failed to fetch services");
    return unwrapList<Service>(await res.json());
  });

export const CarouselListCreateAPIView = async () =>
  withCmsFallback("carousels", async () => {
    const response = await fetch(`${baseAPI}/info/carousels/`);
    if (!response.ok) throw new Error("Network response was not ok");
    return unwrapList(await response.json());
  });

const fetchProjects = async (): Promise<Project[]> =>
  withCmsFallback<Project>("projects", async () => {
    const response = await fetch(`${baseAPI}/project/projects/`);
    if (!response.ok) throw new Error("Failed to fetch projects");
    return unwrapList<Project>(await response.json());
  });

export { fetchProjects };

export interface AboutUsData {
  id: number;
  title: string;
  logo: string;
  backgroundImage: string;
  about: string;
  born_date: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  linkedin: string | null;
  facebook: string;
  twitter: string;
  instagram: string;
}

export async function fetchAboutUsData(): Promise<AboutUsData | null> {
  return withCmsFallbackOne<AboutUsData>("aboutus", async () => {
    const response = await fetch(`${baseAPI}/info/aboutus/`);
    if (!response.ok) throw new Error("Failed to fetch data");
    const data = await response.json();
    return unwrapList<AboutUsData>(data)[0] || null;
  });
}

export const fetchTeamData = async (): Promise<TeamMemberData[]> =>
  withCmsFallback<TeamMemberData>("teams", async () => {
    const response = await fetch(`${baseAPI}/info/teams/`);
    if (!response.ok) throw new Error("Failed to fetch team");
    return unwrapList<TeamMemberData>(await response.json());
  });

export const fetchWhyChooseUsData = async (): Promise<WhyChooseUsData> => {
  const response = await fetch(`${baseAPI}/info/whychooseus/`);
  const data = await response.json();
  const list = unwrapList<WhyChooseUsData>(data);
  return list[0] ?? (data as WhyChooseUsData);
};

export const submitContactForm = async (formData: ContactFormData): Promise<void> => {
  await fetch(`${baseAPI}/info/contacts/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });
};

export interface Testimonial {
  id: number;
  author: string;
  position: string;
  company: string;
  image: string;
  content: string;
  stars: number;
}

export const fetchTestimonials = async (): Promise<Testimonial[]> =>
  withCmsFallback<Testimonial>("testimonials", async () => {
    const response = await axios.get(`${baseAPI}/info/testimonials/`);
    return unwrapList<Testimonial>(response.data);
  });

export const postTestimonial = async (formData: FormData): Promise<void> => {
  try {
    await axios.post(`${baseAPI}/info/testimonials/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  } catch {
    throw new Error("Failed to post testimonial");
  }
};
