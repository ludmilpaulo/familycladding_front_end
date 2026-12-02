"use client";

import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { adminFetch } from "@/lib/adminAPI";

type Rule = {
  id?: number;
  from_path: string;
  to_path: string;
  status_code: number;
  is_active: boolean;
  note: string;
};

const empty: Rule = {
  from_path: "",
  to_path: "",
  status_code: 301,
  is_active: true,
  note: "",
};

export default function AdminRedirectsPage() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [form, setForm] = useState<Rule>(empty);
  const [message, setMessage] = useState("");

  const load = () =>
    adminFetch("/redirects/rules/")
      .then((r) => r.json())
      .then((data) => setRules(Array.isArray(data) ? data : data.results || []))
      .catch((e) => setMessage(e.message));

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setMessage("");
    try {
      const path = form.id ? `/redirects/rules/${form.id}/` : "/redirects/rules/";
      const res = await adminFetch(path, {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Unable to save redirect");
      setForm(empty);
      await load();
      setMessage("Redirect saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed");
    }
  };

  const remove = async (id?: number) => {
    if (!id) return;
    await adminFetch(`/redirects/rules/${id}/`, { method: "DELETE" });
    await load();
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display text-brand-ink">URL redirects</h1>
          <p className="text-slate-600 mt-1">
            Manage 301/302 redirects for legacy URLs and content moves.
          </p>
        </div>
        {message ? <p className="text-sm text-brand-gold-deep">{message}</p> : null}

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-soft space-y-3">
            <h2 className="font-display text-2xl">{form.id ? "Edit redirect" : "New redirect"}</h2>
            <label className="block text-sm">
              From path
              <input
                className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2"
                placeholder="/old-path or /serviceDetails?id=1"
                value={form.from_path}
                onChange={(e) => setForm((f) => ({ ...f, from_path: e.target.value }))}
              />
            </label>
            <label className="block text-sm">
              To path
              <input
                className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2"
                placeholder="/en/services/stone-cladding"
                value={form.to_path}
                onChange={(e) => setForm((f) => ({ ...f, to_path: e.target.value }))}
              />
            </label>
            <label className="block text-sm">
              Status
              <select
                className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2"
                value={form.status_code}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status_code: Number(e.target.value) }))
                }
              >
                <option value={301}>301 Permanent</option>
                <option value={302}>302 Temporary</option>
              </select>
            </label>
            <label className="block text-sm">
              Note
              <input
                className="mt-1 w-full border border-slate-200 rounded-sm px-3 py-2"
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              />
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              />
              Active
            </label>
            <button type="button" className="btn-accent" onClick={save}>
              Save redirect
            </button>
          </div>

          <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="font-display text-2xl mb-4">Current rules</h2>
            <ul className="space-y-3 text-sm">
              {rules.map((rule) => (
                <li key={rule.id} className="border-b border-slate-100 pb-3">
                  <p className="font-medium">
                    {rule.from_path} → {rule.to_path}
                  </p>
                  <p className="text-slate-500">
                    {rule.status_code} · {rule.is_active ? "active" : "inactive"}
                  </p>
                  <div className="mt-2 flex gap-3">
                    <button
                      type="button"
                      className="underline text-brand-gold-deep"
                      onClick={() => setForm(rule)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="underline text-red-700"
                      onClick={() => remove(rule.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
