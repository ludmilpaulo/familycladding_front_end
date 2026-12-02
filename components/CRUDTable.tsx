"use client";

import React, { useEffect, useState } from "react";
import { adminAPI, adminEndpoints } from "@/lib/adminAPI";
import { mediaUrl } from "@/lib/config";

interface CRUDTableProps {
  endpoint: string;
  title: string;
  columns: Array<{
    key: string;
    label: string;
    render?: (value: any, item: any) => React.ReactNode;
  }>;
  formFields: Array<{
    key: string;
    label: string;
    type: "text" | "email" | "textarea" | "number" | "date" | "url" | "file" | "select";
    required?: boolean;
    /** FormData field name used when uploading files (defaults to key, then image). */
    uploadName?: string;
    accept?: string;
    options?: Array<{ value: string; label: string }>;
  }>;
  onEdit?: (item: any) => void;
  onDelete?: (id: number) => void;
  /** When true, contacts-style modules can hide create. */
  disableCreate?: boolean;
  hideHeader?: boolean;
  emptyTitle?: string;
  emptyHint?: string;
}

const CRUDTable: React.FC<CRUDTableProps> = ({
  endpoint,
  title,
  columns,
  formFields,
  onEdit,
  onDelete,
  disableCreate = false,
  hideHeader = false,
  emptyTitle = "No records yet",
  emptyHint = "Add your first item to get started.",
}) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [endpoint]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await adminAPI.getAll(endpoint);
      setData(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      if (editingItem) {
        await adminAPI.update(endpoint, editingItem.id, formData);
        setSuccess(`${title} updated`);
      } else {
        await adminAPI.create(endpoint, formData);
        setSuccess(`${title} created`);
      }
      closeForm();
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData(item);
    setShowForm(true);
    setError(null);
    setSuccess(null);
    if (onEdit) onEdit(item);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    try {
      setError(null);
      await adminAPI.delete(endpoint, id);
      setSuccess("Item deleted");
      fetchData();
      if (onDelete) onDelete(id);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleFileUpload = async (file: File, field: { key: string; uploadName?: string }) => {
    const body = new FormData();
    const uploadKey = field.uploadName || field.key || "image";
    body.append(uploadKey, file);
    // Many image endpoints expect `image`
    if (uploadKey !== "image") body.append("image", file);

    try {
      setError(null);
      const result = await adminAPI.uploadFile(adminEndpoints.images, body);
      const url = result.image || result.logo || result.url || result.file;
      setFormData((prev: any) => ({ ...prev, [field.key]: url }));
      setSuccess("Image uploaded");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Upload failed");
    }
  };

  return (
    <div className="space-y-6">
      {!hideHeader ? (
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="eyebrow !text-brand-gold-deep">Content</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-3xl text-brand-ink">{title}</h1>
          </div>
          {!disableCreate && (
            <button
              type="button"
              onClick={() => {
                setShowForm(true);
                setEditingItem(null);
                setFormData({});
                setError(null);
                setSuccess(null);
              }}
              className="admin-btn-primary"
            >
              Add new
            </button>
          )}
        </div>
      ) : (
        !disableCreate && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setShowForm(true);
                setEditingItem(null);
                setFormData({});
                setError(null);
                setSuccess(null);
              }}
              className="admin-btn-primary"
            >
              Add new
            </button>
          </div>
        )
      )}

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
          <div className="admin-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="eyebrow !text-brand-gold-deep">{editingItem ? "Edit" : "Create"}</p>
                <h2 className="font-display text-2xl text-brand-ink mt-1">{title}</h2>
              </div>
              <button type="button" onClick={closeForm} className="admin-btn-ghost">
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formFields.map((field) => (
                <div key={field.key}>
                  <label className="admin-label">
                    {field.label}
                    {field.required ? <span className="text-rose-600"> *</span> : null}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      className="admin-input min-h-[120px]"
                      required={field.required}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className="admin-input"
                      value={
                        formData[field.key] === true || formData[field.key] === "true"
                          ? "true"
                          : formData[field.key] === false || formData[field.key] === "false"
                            ? "false"
                            : String(formData[field.key] ?? field.options?.[0]?.value ?? "")
                      }
                      onChange={(e) => {
                        const raw = e.target.value;
                        const next =
                          raw === "true" ? true : raw === "false" ? false : raw;
                        setFormData({ ...formData, [field.key]: next });
                      }}
                      required={field.required}
                    >
                      {(field.options || []).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "file" ? (
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept={field.accept || "image/*"}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file, field);
                        }}
                        className="admin-input"
                      />
                      {formData[field.key] ? (
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mediaUrl(String(formData[field.key]))}
                            alt=""
                            className="h-16 w-16 object-cover rounded-sm border border-[var(--border-soft)]"
                          />
                          <p className="text-xs text-[var(--text-secondary)] break-all">
                            {String(formData[field.key])}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <input
                      type={field.type}
                      value={formData[field.key] ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [field.key]:
                            field.type === "number"
                              ? e.target.value === ""
                                ? ""
                                : Number(e.target.value)
                              : e.target.value,
                        })
                      }
                      className="admin-input"
                      required={field.required}
                    />
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeForm} className="admin-btn-ghost">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="admin-btn-primary">
                  {saving ? "Saving…" : editingItem ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 rounded-sm bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-brand-black text-brand-gold">
                  <tr>
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em]"
                      >
                        {column.label}
                      </th>
                    ))}
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-soft)]">
                  {data.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--surface)]/80 transition-colors">
                      {columns.map((column) => (
                        <td key={column.key} className="px-5 py-4 text-sm text-brand-ink align-top">
                          {column.render ? column.render(item[column.key], item) : item[column.key]}
                        </td>
                      ))}
                      <td className="px-5 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="admin-btn-ghost !py-1.5 !px-3"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="admin-btn-danger !py-1.5 !px-3"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3 p-4">
              {data.map((item) => (
                <div key={item.id} className="rounded-sm border border-[var(--border-soft)] p-4 bg-white">
                  <div className="space-y-3">
                    {columns.map((column) => (
                      <div key={column.key}>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                          {column.label}
                        </p>
                        <div className="mt-1 text-sm text-brand-ink">
                          {column.render ? column.render(item[column.key], item) : item[column.key]}
                        </div>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-3 border-t border-[var(--border-soft)]">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="admin-btn-dark flex-1"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="admin-btn-danger flex-1"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {data.length === 0 && (
              <div className="text-center py-14 px-6">
                <p className="font-display text-2xl text-brand-ink">{emptyTitle}</p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{emptyHint}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CRUDTable;
