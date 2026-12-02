"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import AdminLayout from "@/components/AdminLayout";
import DocumentLetterhead from "@/components/DocumentLetterhead";
import SignaturePad from "@/components/SignaturePad";
import { adminAPI, adminEndpoints, StudioDocument } from "@/lib/adminAPI";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const emptyDoc = () => ({
  title: "",
  doc_type: "letter" as StudioDocument["doc_type"],
  body_html: "<p>Dear Client,</p><p><br/></p><p>Yours sincerely,</p><p>Family Cladding</p>",
  status: "draft" as StudioDocument["status"],
  recipient_name: "",
  recipient_email: "",
});

const DocumentsAdmin: React.FC = () => {
  const [docs, setDocs] = useState<StudioDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editing, setEditing] = useState<StudioDocument | null>(null);
  const [form, setForm] = useState(emptyDoc());
  const [showEditor, setShowEditor] = useState(false);
  const [showSign, setShowSign] = useState(false);
  const [signerName, setSignerName] = useState("");
  const [signature, setSignature] = useState("");
  const [previewId, setPreviewId] = useState<number | null>(null);

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ align: [] }],
        ["link"],
        ["clean"],
      ],
    }),
    []
  );

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminAPI.getAll(adminEndpoints.documents);
      setDocs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyDoc());
    setShowEditor(true);
  };

  const openEdit = (doc: StudioDocument) => {
    setEditing(doc);
    setForm({
      title: doc.title,
      doc_type: doc.doc_type,
      body_html: doc.body_html || "",
      status: doc.status,
      recipient_name: doc.recipient_name || "",
      recipient_email: doc.recipient_email || "",
    });
    setShowEditor(true);
  };

  const saveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      if (editing) {
        await adminAPI.update(adminEndpoints.documents, editing.id, form);
        setSuccess("Document updated");
      } else {
        await adminAPI.create(adminEndpoints.documents, form);
        setSuccess("Document created");
      }
      setShowEditor(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save document");
    } finally {
      setSaving(false);
    }
  };

  const removeDoc = async (id: number) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await adminAPI.delete(adminEndpoints.documents, id);
      setSuccess("Document deleted");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const openSign = (doc: StudioDocument) => {
    setEditing(doc);
    setSignerName(doc.signer_name || "");
    setSignature(doc.signature_data || "");
    setShowSign(true);
  };

  const submitSign = async () => {
    if (!editing) return;
    try {
      setError(null);
      await adminAPI.signDocument(editing.id, {
        signer_name: signerName,
        signature_data: signature,
      });
      setSuccess("Document signed");
      setShowSign(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign");
    }
  };

  const sendDoc = async (doc: StudioDocument) => {
    const email = window.prompt("Send to email address:", doc.recipient_email || "");
    if (!email) return;
    try {
      await adminAPI.sendDocument(doc.id, {
        recipient_email: email,
        recipient_name: doc.recipient_name,
      });
      setSuccess(`Document emailed from info@familycladding.co.za to ${email}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email");
    }
  };

  const previewDoc = previewId != null ? docs.find((d) => d.id === previewId) : null;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="eyebrow !text-brand-gold-deep">Studio documents</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-3xl text-brand-ink">Letters & agreements</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Word-style editing with Family Cladding letterhead, footer, and digital signature.
            </p>
          </div>
          <button type="button" className="admin-btn-primary" onClick={openCreate}>
            New document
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
                <div key={i} className="h-12 rounded-sm bg-black/5 animate-pulse" />
              ))}
            </div>
          ) : docs.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-display text-2xl text-brand-ink">No documents yet</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Create a branded letter, quotation, or agreement.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-brand-black text-brand-gold">
                    <tr>
                      {["Title", "Type", "Status", "Recipient", "Updated", "Actions"].map((label) => (
                        <th
                          key={label}
                          className="px-4 py-3 text-left text-[11px] uppercase tracking-[0.12em]"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {docs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-[var(--surface)]/80">
                        <td className="px-4 py-3 text-sm font-medium text-brand-ink">{doc.title}</td>
                        <td className="px-4 py-3 text-sm capitalize">{doc.doc_type}</td>
                        <td className="px-4 py-3 text-sm capitalize">{doc.status}</td>
                        <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                          {doc.recipient_email || "—"}
                        </td>
                        <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                          {new Date(doc.updated_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="admin-btn-ghost !py-1.5 !px-3"
                              onClick={() => setPreviewId(doc.id)}
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              className="admin-btn-ghost !py-1.5 !px-3"
                              onClick={() => openEdit(doc)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn-dark !py-1.5 !px-3"
                              onClick={() => openSign(doc)}
                            >
                              Sign
                            </button>
                            <button
                              type="button"
                              className="admin-btn-dark !py-1.5 !px-3"
                              onClick={() => sendDoc(doc)}
                            >
                              Email
                            </button>
                            <button
                              type="button"
                              className="admin-btn-danger !py-1.5 !px-3"
                              onClick={() => removeDoc(doc.id)}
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

              <div className="md:hidden divide-y divide-[var(--border-soft)]">
                {docs.map((doc) => (
                  <div key={doc.id} className="p-4 space-y-3">
                    <div>
                      <p className="font-semibold text-brand-ink">{doc.title}</p>
                      <p className="text-sm text-[var(--text-secondary)] mt-1 capitalize">
                        {doc.doc_type} · {doc.status}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 break-all">
                        {doc.recipient_email || "No recipient"} ·{" "}
                        {new Date(doc.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="admin-btn-ghost !py-1.5 !px-3"
                        onClick={() => setPreviewId(doc.id)}
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        className="admin-btn-ghost !py-1.5 !px-3"
                        onClick={() => openEdit(doc)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-dark !py-1.5 !px-3"
                        onClick={() => openSign(doc)}
                      >
                        Sign
                      </button>
                      <button
                        type="button"
                        className="admin-btn-dark !py-1.5 !px-3"
                        onClick={() => sendDoc(doc)}
                      >
                        Email
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger !py-1.5 !px-3"
                        onClick={() => removeDoc(doc.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showEditor && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center overflow-y-auto p-4">
          <form onSubmit={saveDoc} className="admin-card w-full max-w-5xl my-4 p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow !text-brand-gold-deep">{editing ? "Edit" : "Create"}</p>
                <h2 className="font-display text-2xl text-brand-ink">Document editor</h2>
              </div>
              <button type="button" className="admin-btn-ghost" onClick={() => setShowEditor(false)}>
                Close
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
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
                <label className="admin-label">Type</label>
                <select
                  className="admin-input"
                  value={form.doc_type}
                  onChange={(e) =>
                    setForm({ ...form, doc_type: e.target.value as StudioDocument["doc_type"] })
                  }
                >
                  <option value="letter">Letter</option>
                  <option value="quote">Quotation letter</option>
                  <option value="contract">Agreement</option>
                  <option value="notice">Notice</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="admin-label">Recipient name</label>
                <input
                  className="admin-input"
                  value={form.recipient_name}
                  onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
                />
              </div>
              <div>
                <label className="admin-label">Recipient email</label>
                <input
                  type="email"
                  className="admin-input"
                  value={form.recipient_email}
                  onChange={(e) => setForm({ ...form, recipient_email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Body</label>
              <div className="rounded-sm border border-[var(--border-soft)] bg-white overflow-hidden">
                <ReactQuill
                  theme="snow"
                  value={form.body_html}
                  onChange={(value) => setForm({ ...form, body_html: value })}
                  modules={modules}
                  className="min-h-[280px] [&_.ql-container]:min-h-[240px]"
                />
              </div>
            </div>

            <div className="rounded-sm border border-[var(--border-soft)] p-4 bg-[var(--surface)]">
              <p className="admin-label mb-3">Live letterhead preview</p>
              <DocumentLetterhead title={form.title || "Untitled"} bodyHtml={form.body_html} />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setShowEditor(false)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="admin-btn-primary">
                {saving ? "Saving…" : "Save document"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showSign && editing && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="admin-card w-full max-w-xl p-6 space-y-4">
            <h2 className="font-display text-2xl text-brand-ink">Sign document</h2>
            <p className="text-sm text-[var(--text-secondary)]">{editing.title}</p>
            <div>
              <label className="admin-label">Signer name *</label>
              <input
                className="admin-input"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
              />
            </div>
            <div>
              <label className="admin-label">Draw signature *</label>
              <SignaturePad value={signature} onChange={setSignature} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setShowSign(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                disabled={!signerName || !signature}
                onClick={submitSign}
              >
                Apply signature
              </button>
            </div>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center overflow-y-auto p-4 print:p-0 print:bg-white print:static">
          <div className="w-full max-w-4xl my-4 print:my-0">
            <div className="flex justify-between items-center gap-3 mb-3 print:hidden">
              <h3 className="font-display text-xl text-white">Document preview</h3>
              <div className="flex gap-2">
                <button type="button" className="admin-btn-primary" onClick={() => window.print()}>
                  Print / PDF
                </button>
                <button type="button" className="admin-btn-ghost" onClick={() => setPreviewId(null)}>
                  Close
                </button>
              </div>
            </div>
            <div className="print:static">
              <DocumentLetterhead
                title={previewDoc.title}
                bodyHtml={previewDoc.body_html}
                signerName={previewDoc.signer_name}
                signatureData={previewDoc.signature_data}
                signedAt={previewDoc.signed_at}
              />
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default DocumentsAdmin;
