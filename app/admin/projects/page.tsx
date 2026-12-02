"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI, adminEndpoints, Project } from "@/lib/adminAPI";
import { mediaUrl } from "@/lib/config";

type FormState = {
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  picture_paths: string[];
};

const emptyForm = (): FormState => ({
  name: "",
  description: "",
  start_date: "",
  end_date: "",
  picture_paths: [],
});

const ProjectsAdmin: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminAPI.getAll(adminEndpoints.projects);
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setShowForm(true);
    setError(null);
    setSuccess(null);
  };

  const openEdit = (project: Project) => {
    setEditing(project);
    setForm({
      name: project.name || "",
      description: project.description || "",
      start_date: project.start_date || "",
      end_date: project.end_date || "",
      picture_paths: (project.pictures || []).map((p) => p.image).filter(Boolean),
    });
    setShowForm(true);
    setError(null);
    setSuccess(null);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm());
  };

  const uploadImages = async (files: FileList | null) => {
    if (!files?.length) return;
    try {
      setUploading(true);
      setError(null);
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("image", file);
        const result = await adminAPI.uploadFile(adminEndpoints.images, body);
        if (result?.image) uploaded.push(result.image);
      }
      setForm((prev) => ({
        ...prev,
        picture_paths: [...prev.picture_paths, ...uploaded],
      }));
      setSuccess(`${uploaded.length} image(s) uploaded`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (path: string) => {
    setForm((prev) => ({
      ...prev,
      picture_paths: prev.picture_paths.filter((p) => p !== path),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      const payload = {
        name: form.name,
        description: form.description,
        start_date: form.start_date,
        end_date: form.end_date,
        picture_paths: form.picture_paths,
      };
      if (editing) {
        await adminAPI.update(adminEndpoints.projects, editing.id, payload);
        setSuccess("Project updated");
      } else {
        await adminAPI.create(adminEndpoints.projects, payload);
        setSuccess("Project created");
      }
      closeForm();
      loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await adminAPI.delete(adminEndpoints.projects, id);
      setSuccess("Project deleted");
      loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="eyebrow !text-brand-gold-deep">Portfolio</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-3xl text-brand-ink">Projects</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Manage gallery projects and façade images.
            </p>
          </div>
          <button type="button" onClick={openCreate} className="admin-btn-primary">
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

        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
            <div className="admin-card w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="eyebrow !text-brand-gold-deep">{editing ? "Edit" : "Create"}</p>
                  <h2 className="font-display text-2xl text-brand-ink mt-1">Project</h2>
                </div>
                <button type="button" onClick={closeForm} className="admin-btn-ghost">
                  Close
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="admin-label">Name *</label>
                  <input
                    className="admin-input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="admin-label">Description *</label>
                  <textarea
                    className="admin-input min-h-[110px]"
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Start date *</label>
                    <input
                      type="date"
                      className="admin-input"
                      required
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="admin-label">End date *</label>
                    <input
                      type="date"
                      className="admin-input"
                      required
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label">Gallery images</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="admin-input"
                    onChange={(e) => uploadImages(e.target.files)}
                  />
                  {uploading && (
                    <p className="mt-2 text-xs text-brand-gold-deep">Uploading images…</p>
                  )}
                  {form.picture_paths.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {form.picture_paths.map((path) => (
                        <div key={path} className="relative group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mediaUrl(path)}
                            alt=""
                            className="h-24 w-full object-cover rounded-sm border border-[var(--border-soft)]"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(path)}
                            className="absolute top-1 right-1 admin-btn-danger !py-1 !px-2 text-xs opacity-0 group-hover:opacity-100"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={closeForm} className="admin-btn-ghost">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving || uploading} className="admin-btn-primary">
                    {saving ? "Saving…" : editing ? "Update project" : "Create project"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-sm bg-black/5 animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-14">
              <p className="font-display text-2xl text-brand-ink">No projects yet</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Add a project with gallery images for the public site.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-soft)]">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4"
                >
                  <div className="flex gap-2 flex-shrink-0">
                    {(project.pictures || []).slice(0, 3).map((pic, idx) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={`${project.id}-${idx}`}
                        src={mediaUrl(pic.image)}
                        alt=""
                        className="h-16 w-16 object-cover rounded-sm border border-[var(--border-soft)]"
                      />
                    ))}
                    {!project.pictures?.length && (
                      <div className="h-16 w-16 rounded-sm bg-brand-black/5 flex items-center justify-center text-xs text-[var(--text-secondary)]">
                        No img
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-xl text-brand-ink">{project.name}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">
                      {project.description}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-wide text-brand-gold-deep">
                      {project.start_date} — {project.end_date}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="admin-btn-ghost"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project.id)}
                      className="admin-btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProjectsAdmin;
