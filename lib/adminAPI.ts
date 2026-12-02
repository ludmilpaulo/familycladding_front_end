export { baseAPI, mediaUrl } from '@/lib/config';
import { baseAPI, unwrapList } from '@/lib/config';

const TOKEN_KEY = 'admin_token';
const REFRESH_KEY = 'admin_refresh';

export function getAdminToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function clearAdminSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return null;

  const response = await fetch(`${baseAPI}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    clearAdminSession();
    return null;
  }

  const data = await response.json();
  localStorage.setItem(TOKEN_KEY, data.access);
  return data.access as string;
}

function redirectToLogin() {
  clearAdminSession();
  if (typeof window !== 'undefined' && !window.location.pathname.includes('/admin/login')) {
    window.location.href = '/admin/login';
  }
}

export async function adminFetch(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const token = getAdminToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${baseAPI}${path}`, { ...init, headers });

  if (response.status === 401 && retry) {
    const next = await refreshAccessToken();
    if (next) return adminFetch(path, init, false);
    redirectToLogin();
  }

  return response;
}

async function readError(response: Response, fallback: string) {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (typeof data?.error === 'string') return data.error;
  } catch {
    /* ignore */
  }
  return fallback;
}

// Generic CRUD operations
export const adminAPI = {
  getAll: async (endpoint: string): Promise<any[]> => {
    const response = await adminFetch(endpoint);
    if (!response.ok) throw new Error(await readError(response, 'Failed to fetch data'));
    return unwrapList(await response.json());
  },

  getOne: async (endpoint: string, id: number): Promise<any> => {
    const response = await adminFetch(`${endpoint}${id}/`);
    if (!response.ok) throw new Error(await readError(response, 'Failed to fetch data'));
    return response.json();
  },

  create: async (endpoint: string, data: any) => {
    const response = await adminFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(await readError(response, 'Failed to create item'));
    return response.json();
  },

  update: async (endpoint: string, id: number, data: any) => {
    const response = await adminFetch(`${endpoint}${id}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(await readError(response, 'Failed to update item'));
    return response.json();
  },

  patch: async (endpoint: string, id: number, data: any) => {
    const response = await adminFetch(`${endpoint}${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(await readError(response, 'Failed to update item'));
    return response.json();
  },

  delete: async (endpoint: string, id: number) => {
    const response = await adminFetch(`${endpoint}${id}/`, { method: 'DELETE' });
    if (!response.ok) throw new Error(await readError(response, 'Failed to delete item'));
  },

  uploadFile: async (endpoint: string, formData: FormData) => {
    const response = await adminFetch(endpoint, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error(await readError(response, 'Failed to upload file'));
    return response.json();
  },

  sendInvoice: async (invoiceId: number) => {
    const response = await adminFetch(`/invoice/invoices/${invoiceId}/send/`, { method: 'POST' });
    if (!response.ok) throw new Error(await readError(response, 'Failed to send invoice'));
    return response.json();
  },

  markInvoicePaid: async (invoiceId: number) => {
    const response = await adminFetch(`/invoice/invoices/${invoiceId}/mark-paid/`, { method: 'POST' });
    if (!response.ok) throw new Error(await readError(response, 'Failed to mark invoice as paid'));
    return response.json();
  },

  getAttendance: async (query = '') => {
    const response = await adminFetch(`/workforce/attendance/${query}`);
    if (!response.ok) throw new Error(await readError(response, 'Failed to load attendance'));
    return response.json();
  },

  getAttendanceSummary: async (query = '') => {
    const response = await adminFetch(`/workforce/attendance/summary/${query}`);
    if (!response.ok) throw new Error(await readError(response, 'Failed to load summary'));
    return response.json();
  },

  signDocument: async (id: number, payload: { signer_name: string; signature_data: string }) => {
    const response = await adminFetch(`/docs/documents/${id}/sign/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await readError(response, 'Failed to sign document'));
    return response.json();
  },

  sendDocument: async (
    id: number,
    payload?: { recipient_email?: string; recipient_name?: string }
  ) => {
    const response = await adminFetch(`/docs/documents/${id}/send/`, {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    });
    if (!response.ok) throw new Error(await readError(response, 'Failed to send document'));
    return response.json();
  },
};

export const adminEndpoints = {
  about: '/info/aboutus/',
  carousel: '/info/carousels/',
  images: '/info/images/',
  services: '/service/services/',
  projects: '/project/projects/',
  team: '/info/teams/',
  testimonials: '/info/testimonials/',
  whyChooseUs: '/info/whychooseus/',
  contacts: '/info/contacts/',
  invoices: '/invoice/invoices/',
  employees: '/workforce/employees/',
  attendance: '/workforce/attendance/',
  documents: '/docs/documents/',
  clientUsers: '/clients/admin/users/',
  clientProjects: '/clients/admin/projects/',
  clientAppointments: '/clients/admin/appointments/',
  clientInquiries: '/clients/admin/inquiries/',
};

export interface AboutUs {
  id: number;
  title: string;
  logo?: string;
  backgroundImage?: string;
  about: string;
  born_date?: string;
  address?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  instagram?: string;
}

export interface Carousel {
  id: number;
  title: string;
  sub_title: string;
  image: Image[];
}

export interface Image {
  id: number;
  image: string;
}

export interface Service {
  id: number;
  title: string;
  logo?: string;
  description: string;
  price?: number;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  pictures: ProjectImage[];
}

export interface ProjectImage {
  id: number;
  image: string;
}

export interface Team {
  id: number;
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

export interface Testimonial {
  id: number;
  author: string;
  position: string;
  company: string;
  image: string;
  content: string;
  stars: number;
}

export interface WhyChooseUs {
  id: number;
  title: string;
  content: string;
}

export interface Contact {
  id: number;
  subject: string;
  name: string;
  email: string;
  address: string;
  company: string;
  phone: string;
  message: string;
  timestamp: string;
}

export interface InvoiceItem {
  id: number;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  client_name: string;
  client_email: string;
  client_address: string;
  client_phone?: string;
  issue_date: string;
  due_date: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  subtotal: number | string;
  include_vat?: boolean;
  tax_rate: number | string;
  tax_amount: number | string;
  total_amount: number | string;
  notes?: string;
  terms_conditions?: string;
  created_at: string;
  updated_at: string;
  sent_at?: string;
  paid_at?: string;
  items: InvoiceItem[];
}

export interface Employee {
  id: number;
  name: string;
  role?: string;
  phone?: string;
  email?: string;
  default_daily_amount?: number | string | null;
  is_active: boolean;
}

export interface AttendanceEntry {
  id: number;
  employee: number;
  employee_name: string;
  date: string;
  present: boolean;
  daily_amount?: number | string | null;
  effective_amount: number | string;
  notes?: string;
  day: number;
  weekday: string;
  weekday_number: number;
  month: number;
  month_name: string;
  year: number;
  week_of_year: number;
}

export interface StudioDocument {
  id: number;
  title: string;
  doc_type: 'letter' | 'quote' | 'contract' | 'notice' | 'other';
  body_html: string;
  status: 'draft' | 'final' | 'signed' | 'sent';
  recipient_name?: string;
  recipient_email?: string;
  signer_name?: string;
  signature_data?: string;
  signed_at?: string | null;
  sent_at?: string | null;
  created_at: string;
  updated_at: string;
}
