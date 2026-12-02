import { baseAPI, unwrapList } from "@/lib/config";

const TOKEN_KEY = "client_token";
const REFRESH_KEY = "client_refresh";
const USER_KEY = "client_user";

export type ClientUser = {
  id: number;
  email: string;
  name: string;
  is_staff?: boolean;
  is_superuser?: boolean;
};

export function isAdminUser(user?: ClientUser | null) {
  return Boolean(user?.is_staff || user?.is_superuser);
}

export type ClientProfile = {
  id: number;
  email: string;
  username: string;
  name: string;
  phone: string;
  company: string;
};

export type ClientProject = {
  id: number;
  client: number;
  client_email?: string;
  client_name?: string;
  title: string;
  description: string;
  status: "quoted" | "scheduled" | "in_progress" | "on_hold" | "completed";
  progress_percent: number;
  location: string;
  updates: Array<{ date?: string; note?: string }>;
  created_at: string;
  updated_at: string;
};

export type ClientAppointment = {
  id: number;
  client: number;
  client_email?: string;
  client_name?: string;
  preferred_date: string;
  preferred_time?: string | null;
  service_interest: string;
  notes: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  response_note: string;
  created_at: string;
  updated_at: string;
};

export type ClientInquiry = {
  id: number;
  client: number;
  client_email?: string;
  client_name?: string;
  subject: string;
  message: string;
  status: "open" | "answered" | "closed";
  admin_reply: string;
  created_at: string;
  updated_at: string;
};

export type ClientInvoice = {
  id: number;
  invoice_number: string;
  client_name: string;
  client_email: string;
  client_address: string;
  client_phone?: string;
  issue_date: string;
  due_date: string;
  status: string;
  subtotal: string | number;
  include_vat?: boolean;
  tax_rate: string | number;
  tax_amount: string | number;
  total_amount: string | number;
  notes?: string;
  terms_conditions?: string;
  items?: Array<{
    id?: number;
    description: string;
    quantity: number | string;
    unit_price: number | string;
    total_price?: number | string;
  }>;
};

export type AuthResponse = {
  access: string;
  refresh: string;
  user?: ClientUser;
};

export function getClientToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getClientUser(): ClientUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as ClientUser) : null;
  } catch {
    return null;
  }
}

export function clearClientSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

function storeSession(data: AuthResponse) {
  localStorage.setItem(TOKEN_KEY, data.access);
  localStorage.setItem(REFRESH_KEY, data.refresh);
  if (data.user) localStorage.setItem(USER_KEY, JSON.stringify(data.user));
}

/** Staff/superusers go to the admin dashboard; clients stay in the portal. */
export function finalizeAuth(data: AuthResponse): "/admin" | "/client" {
  if (isAdminUser(data.user)) {
    localStorage.setItem("admin_token", data.access);
    if (data.refresh) localStorage.setItem("admin_refresh", data.refresh);
    clearClientSession();
    return "/admin";
  }
  storeSession(data);
  return "/client";
}

export function promoteClientSessionToAdmin(): boolean {
  if (typeof window === "undefined") return false;
  const user = getClientUser();
  if (!isAdminUser(user)) return false;
  const token = localStorage.getItem(TOKEN_KEY);
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (token) localStorage.setItem("admin_token", token);
  if (refresh) localStorage.setItem("admin_refresh", refresh);
  clearClientSession();
  return true;
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!refresh) return null;
  const response = await fetch(`${baseAPI}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!response.ok) {
    clearClientSession();
    return null;
  }
  const data = await response.json();
  localStorage.setItem(TOKEN_KEY, data.access);
  return data.access as string;
}

function redirectToLogin() {
  clearClientSession();
  if (typeof window !== "undefined" && !window.location.pathname.includes("/client/login")) {
    window.location.href = "/client/login";
  }
}

async function readError(response: Response, fallback: string) {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.error === "string") return data.error;
    const first = Object.values(data || {})[0];
    if (Array.isArray(first) && typeof first[0] === "string") return first[0];
    if (typeof first === "string") return first;
  } catch {
    /* ignore */
  }
  return fallback;
}

async function clientFetch(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const token = getClientToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${baseAPI}${path}`, { ...init, headers });
  if (response.status === 401 && retry) {
    const next = await refreshAccessToken();
    if (next) return clientFetch(path, init, false);
    redirectToLogin();
  }
  return response;
}

export const clientAPI = {
  register: async (payload: {
    email: string;
    password: string;
    name?: string;
    phone?: string;
    company?: string;
  }) => {
    const response = await fetch(`${baseAPI}/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await readError(response, "Registration failed"));
    const data = (await response.json()) as AuthResponse;
    return { ...data, destination: finalizeAuth(data) };
  },

  login: async (email: string, password: string) => {
    const response = await fetch(`${baseAPI}/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: email, password }),
    });
    if (!response.ok) throw new Error(await readError(response, "Login failed"));
    const data = (await response.json()) as AuthResponse;
    return { ...data, destination: finalizeAuth(data) };
  },

  googleLogin: async (idToken: string) => {
    const response = await fetch(`${baseAPI}/auth/google/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: idToken }),
    });
    if (!response.ok) throw new Error(await readError(response, "Google sign-in failed"));
    const data = (await response.json()) as AuthResponse;
    return { ...data, destination: finalizeAuth(data) };
  },

  me: async () => {
    const response = await clientFetch("/clients/me/");
    if (!response.ok) throw new Error(await readError(response, "Failed to load profile"));
    return (await response.json()) as ClientProfile;
  },

  updateMe: async (payload: Partial<Pick<ClientProfile, "name" | "phone" | "company">>) => {
    const response = await clientFetch("/clients/me/", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await readError(response, "Failed to update profile"));
    return (await response.json()) as ClientProfile;
  },

  projects: async () => {
    const response = await clientFetch("/clients/projects/");
    if (!response.ok) throw new Error(await readError(response, "Failed to load projects"));
    return unwrapList<ClientProject>(await response.json());
  },

  inquiries: async () => {
    const response = await clientFetch("/clients/inquiries/");
    if (!response.ok) throw new Error(await readError(response, "Failed to load inquiries"));
    return unwrapList<ClientInquiry>(await response.json());
  },

  createInquiry: async (payload: { subject: string; message: string }) => {
    const response = await clientFetch("/clients/inquiries/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await readError(response, "Failed to send inquiry"));
    return (await response.json()) as ClientInquiry;
  },

  appointments: async () => {
    const response = await clientFetch("/clients/appointments/");
    if (!response.ok) throw new Error(await readError(response, "Failed to load appointments"));
    return unwrapList<ClientAppointment>(await response.json());
  },

  createAppointment: async (payload: {
    preferred_date: string;
    preferred_time?: string;
    service_interest?: string;
    notes?: string;
  }) => {
    const response = await clientFetch("/clients/appointments/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(await readError(response, "Failed to book appointment"));
    return (await response.json()) as ClientAppointment;
  },

  invoices: async () => {
    const response = await clientFetch("/clients/invoices/");
    if (!response.ok) throw new Error(await readError(response, "Failed to load invoices"));
    return unwrapList<ClientInvoice>(await response.json());
  },
};

export const clientAdminEndpoints = {
  users: "/clients/admin/users/",
  projects: "/clients/admin/projects/",
  appointments: "/clients/admin/appointments/",
  inquiries: "/clients/admin/inquiries/",
};
