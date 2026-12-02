"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI, adminEndpoints } from "@/lib/adminAPI";

type ClientUser = {
  id: number;
  email: string;
  name: string;
};

type Project = {
  id: number;
  client: number;
  client_email?: string;
  client_name?: string;
  title: string;
  description: string;
  status: string;
  progress_percent: number;
  location: string;
  updates: Array<{ date?: string; note?: string }>;
};

const emptyForm = {
  client: "",
  title: "",
  description: "",
  status: "quoted",
  progress_percent: 0,
  location: "",
  update_note: "",
};

export default function AdminClientProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<ClientUser[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<Project | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const [projectData, userData] = await Promise.all([
        adminAPI.getAll(adminEndpoints.clientProjects),
        adminAPI.getAll(adminEndpoints.clientUsers),
      ]);
      setProjects(projectData as Project[]);
      setUsers(userData as ClientUser[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setForm({
      client: String(project.client),
      title: project.title,
      description: project.description || "",
      status: project.status,
      progress_percent: project.progress_percent || 0,
      location: project.location || "",
      update_note: "",
    });
    setShowForm(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client || !form.title.trim()) {
      setError("Client and title are required");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      const updates = [...(editing?.updates || [])];
      if (form.update_note.trim()) {
        updates.unshift({
          date: new Date().toISOString().slice(0, 10),
          note: form.update_note.trim(),
        });
      }
      const payload = {
        client: Number(form.client),
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        progress_percent: Number(form.progress_percent) || 0,
        location: form.location.trim(),
        updates,
      };
      if (editing) {
        await adminAPI.update(adminEndpoints.clientProjects, editing.id, payload);
        setSuccess("Project updated");
      } else {
        await adminAPI.create(adminEndpoints.clientProjects, payload);
        setSuccess("Project created");
      }
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    if (!window.confirm("Delete this client project?")) return;
    try {
      await adminAPI.delete(adminEndpoints.clientProjects, id);
      setSuccess("Project deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="eyebrow !text-brand-gold-deep">Client portal</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-3xl text-brand-ink">Client projects</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Assign progress to registered clients. They see updates in their portal.
            </p>
          </div>
          <button type="button" className="admin-btn-primary" onClick={openCreate}>
            Add project
          </button>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-black/5 animate-pulse rounded-sm" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-2xl text-brand-ink">No client projects yet</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Clients must sign up first, then you can assign a project to their account.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {projects.map((project) => (
                <div key={project.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-brand-ink">{project.title}</p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {project.client_name || project.client_email} · {project.status.replace("_", " ")} ·{" "}
                      {project.progress_percent}%
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="admin-btn-ghost" onClick={() => openEdit(project)}>
                      Edit
                    </button>
                    <button type="button" className="admin-btn-danger" onClick={() => remove(project.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center overflow-y-auto p-4">
          <form onSubmit={save} className="admin-card w-full max-w-2xl my-4 p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-2xl text-brand-ink">
                {editing ? "Edit project" : "New client project"}
              </h2>
              <button type="button" className="admin-btn-ghost" onClick={() => setShowForm(false)}>
                Close
              </button>
            </div>
            <div>
              <label className="admin-label">Client *</label>
              <select
                required
                className="admin-input"
                value={form.client}
                onChange={(e) => setForm({ ...form, client: e.target.value })}
              >
                <option value="">Select client…</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email} ({user.email})
                  </option>
                ))}
              </select>
              {users.length === 0 && (
                <p className="text-xs text-rose-700 mt-1">
                  No registered clients yet. Ask them to sign up at /client/signup.
                </p>
              )}
            </div>
            <div>
              <label className="admin-label">Title *</label>
              <input
                required
                className="admin-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="admin-label">Description</label>
              <textarea
                className="admin-input min-h-[90px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="admin-label">Status</label>
                <select
                  className="admin-input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="quoted">Quoted</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="in_progress">In progress</option>
                  <option value="on_hold">On hold</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="admin-label">Progress %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="admin-input"
                  value={form.progress_percent}
                  onChange={(e) =>
                    setForm({ ...form, progress_percent: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className="admin-label">Location</label>
                <input
                  className="admin-input"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="admin-label">Add update note</label>
              <textarea
                className="admin-input min-h-[80px]"
                value={form.update_note}
                onChange={(e) => setForm({ ...form, update_note: e.target.value })}
                placeholder="Optional timeline note visible to the client"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="admin-btn-primary">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
