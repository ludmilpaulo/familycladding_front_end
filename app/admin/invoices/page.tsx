"use client";

import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import InvoicePreview, { InvoicePreviewData } from "@/components/InvoicePreview";
import { adminAPI, adminEndpoints, Invoice } from "@/lib/adminAPI";

type FormItem = {
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

type FormState = {
  client_name: string;
  client_email: string;
  client_address: string;
  client_phone: string;
  issue_date: string;
  due_date: string;
  include_vat: boolean;
  tax_rate: number;
  notes: string;
  terms_conditions: string;
  items: FormItem[];
};

type StatusFilter = "all" | "draft" | "sent" | "paid" | "overdue" | "cancelled";

const emptyForm = (): FormState => ({
  client_name: "",
  client_email: "",
  client_address: "",
  client_phone: "",
  issue_date: new Date().toISOString().split("T")[0],
  due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  include_vat: true,
  tax_rate: 15,
  notes: "",
  terms_conditions:
    "Payment due within 30 days of invoice date. Bank: Nedbank · Name: Family Cladding · Account: 1185169733. Use the invoice number as payment reference.",
  items: [{ description: "", quantity: 1, unit_price: 0, total_price: 0 }],
});

const toNumber = (value: number | string | undefined | null) => {
  const n = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(n) ? n : 0;
};

const money = (value: number | string) => `R${toNumber(value).toFixed(2)}`;

const InvoicesAdmin: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [preview, setPreview] = useState<InvoicePreviewData | null>(null);
  const [formData, setFormData] = useState<FormState>(emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const totals = useMemo(() => {
    const subtotal = formData.items.reduce((sum, item) => sum + toNumber(item.total_price), 0);
    const rate = formData.include_vat ? toNumber(formData.tax_rate) : 0;
    const tax_amount = (subtotal * rate) / 100;
    return {
      subtotal,
      tax_amount,
      total_amount: subtotal + tax_amount,
      tax_rate: rate,
    };
  }, [formData.items, formData.include_vat, formData.tax_rate]);

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? invoices
        : invoices.filter((invoice) => invoice.status === statusFilter),
    [invoices, statusFilter]
  );

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await adminAPI.getAll(adminEndpoints.invoices);
      setInvoices(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Could not load invoices.");
    } finally {
      setLoading(false);
    }
  };

  const buildPayload = () => ({
    ...formData,
    tax_rate: formData.include_vat ? formData.tax_rate : 0,
    subtotal: totals.subtotal,
    items: formData.items.map(({ description, quantity, unit_price }) => ({
      description,
      quantity,
      unit_price,
    })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const payload = buildPayload();
      if (editingInvoice) {
        await adminAPI.update(adminEndpoints.invoices, editingInvoice.id, payload);
        setSuccess("Invoice updated");
      } else {
        await adminAPI.create(adminEndpoints.invoices, payload);
        setSuccess("Invoice created");
      }
      setShowForm(false);
      setEditingInvoice(null);
      setFormData(emptyForm());
      await fetchInvoices();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to save invoice.");
    } finally {
      setSaving(false);
    }
  };

  const openCreate = () => {
    setEditingInvoice(null);
    setFormData(emptyForm());
    setShowForm(true);
    setError(null);
    setSuccess(null);
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      client_name: invoice.client_name,
      client_email: invoice.client_email,
      client_address: invoice.client_address,
      client_phone: invoice.client_phone || "",
      issue_date: String(invoice.issue_date).slice(0, 10),
      due_date: String(invoice.due_date).slice(0, 10),
      include_vat: Boolean(invoice.include_vat ?? toNumber(invoice.tax_rate) > 0),
      tax_rate: toNumber(invoice.tax_rate) || 15,
      notes: invoice.notes || "",
      terms_conditions: invoice.terms_conditions || "",
      items:
        invoice.items?.length > 0
          ? invoice.items.map((item) => ({
              description: item.description,
              quantity: toNumber(item.quantity),
              unit_price: toNumber(item.unit_price),
              total_price: toNumber(item.total_price),
            }))
          : [{ description: "", quantity: 1, unit_price: 0, total_price: 0 }],
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this invoice permanently?")) return;
    try {
      await adminAPI.delete(adminEndpoints.invoices, id);
      setSuccess("Invoice deleted");
      fetchInvoices();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to delete invoice.");
    }
  };

  const handleSendInvoice = async (id: number) => {
    if (!window.confirm("Send this invoice to the client by email?")) return;
    try {
      await adminAPI.sendInvoice(id);
      setSuccess("Invoice sent");
      fetchInvoices();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to send invoice email.");
    }
  };

  const handleMarkPaid = async (id: number) => {
    if (!window.confirm("Mark this invoice as paid?")) return;
    try {
      await adminAPI.markInvoicePaid(id);
      setSuccess("Invoice marked as paid");
      fetchInvoices();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to mark invoice paid.");
    }
  };

  const updateItem = (index: number, field: keyof FormItem, value: string | number) => {
    const items = [...formData.items];
    const next = { ...items[index], [field]: value };
    next.quantity = toNumber(next.quantity);
    next.unit_price = toNumber(next.unit_price);
    next.total_price = next.quantity * next.unit_price;
    items[index] = next;
    setFormData({ ...formData, items });
  };

  const openPreviewFromForm = () => {
    setPreview({
      invoice_number: editingInvoice?.invoice_number,
      client_name: formData.client_name || "Client",
      client_email: formData.client_email,
      client_address: formData.client_address,
      client_phone: formData.client_phone,
      issue_date: formData.issue_date,
      due_date: formData.due_date,
      include_vat: formData.include_vat,
      tax_rate: totals.tax_rate,
      subtotal: totals.subtotal,
      tax_amount: totals.tax_amount,
      total_amount: totals.total_amount,
      notes: formData.notes,
      terms_conditions: formData.terms_conditions,
      items: formData.items,
      status: editingInvoice?.status || "draft",
    });
  };

  const openPreviewFromInvoice = (invoice: Invoice) => {
    const includeVat = Boolean(invoice.include_vat ?? toNumber(invoice.tax_rate) > 0);
    setPreview({
      invoice_number: invoice.invoice_number,
      client_name: invoice.client_name,
      client_email: invoice.client_email,
      client_address: invoice.client_address,
      client_phone: invoice.client_phone,
      issue_date: String(invoice.issue_date).slice(0, 10),
      due_date: String(invoice.due_date).slice(0, 10),
      include_vat: includeVat,
      tax_rate: toNumber(invoice.tax_rate),
      subtotal: toNumber(invoice.subtotal),
      tax_amount: toNumber(invoice.tax_amount),
      total_amount: toNumber(invoice.total_amount),
      notes: invoice.notes,
      terms_conditions: invoice.terms_conditions,
      items: invoice.items || [],
      status: invoice.status,
    });
  };

  const statusClass = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-neutral-100 text-neutral-700";
      case "sent":
        return "bg-sky-100 text-sky-800";
      case "paid":
        return "bg-emerald-100 text-emerald-800";
      case "overdue":
        return "bg-rose-100 text-rose-800";
      default:
        return "bg-neutral-100 text-neutral-700";
    }
  };

  const filters: StatusFilter[] = ["all", "draft", "sent", "paid", "overdue", "cancelled"];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="eyebrow !text-brand-gold-deep">Billing</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-3xl text-brand-ink">Invoices</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Create invoices with or without VAT, preview, print, email, and mark paid.
            </p>
          </div>
          <button type="button" onClick={openCreate} className="admin-btn-primary">
            New invoice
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="admin-card p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">
              Total invoices
            </p>
            <p className="font-display text-3xl text-brand-ink mt-1">{invoices.length}</p>
          </div>
          <div className="admin-card p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">
              Outstanding
            </p>
            <p className="font-display text-3xl text-brand-ink mt-1">
              {money(
                invoices
                  .filter((i) => i.status === "sent" || i.status === "overdue")
                  .reduce((sum, i) => sum + toNumber(i.total_amount), 0)
              )}
            </p>
          </div>
          <div className="admin-card p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)]">Paid</p>
            <p className="font-display text-3xl text-brand-ink mt-1">
              {money(
                invoices
                  .filter((i) => i.status === "paid")
                  .reduce((sum, i) => sum + toNumber(i.total_amount), 0)
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 text-sm rounded-sm border transition-colors ${
                statusFilter === filter
                  ? "bg-brand-black text-brand-gold border-brand-black"
                  : "bg-white text-brand-ink border-[var(--border-soft)] hover:border-brand-gold"
              }`}
            >
              {filter === "all" ? "All" : filter}
            </button>
          ))}
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center overflow-y-auto p-4">
            <div className="admin-card w-full max-w-4xl my-6 overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--border-soft)] flex items-center justify-between bg-brand-black text-white">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-brand-gold">Invoice</p>
                  <h2 className="font-display text-xl">
                    {editingInvoice ? `Edit ${editingInvoice.invoice_number}` : "Create invoice"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingInvoice(null);
                  }}
                  className="admin-btn-ghost !bg-transparent !text-white !border-white/20"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="rounded-sm border border-brand-gold/30 bg-[var(--surface)] p-4">
                  <p className="admin-label">VAT options</p>
                  <div className="grid sm:grid-cols-2 gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, include_vat: true, tax_rate: formData.tax_rate || 15 })
                      }
                      className={`text-left rounded-sm border px-4 py-3 transition-colors ${
                        formData.include_vat
                          ? "border-brand-black bg-white"
                          : "border-[var(--border-soft)] bg-white/60"
                      }`}
                    >
                      <p className="font-semibold text-brand-ink">With VAT</p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Standard South African VAT at 15%
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, include_vat: false, tax_rate: 0 })}
                      className={`text-left rounded-sm border px-4 py-3 transition-colors ${
                        !formData.include_vat
                          ? "border-brand-black bg-white"
                          : "border-[var(--border-soft)] bg-white/60"
                      }`}
                    >
                      <p className="font-semibold text-brand-ink">Without VAT</p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Zero-rated / VAT not applicable
                      </p>
                    </button>
                  </div>
                  {formData.include_vat && (
                    <div className="mt-3 max-w-xs">
                      <label className="admin-label">VAT rate (%)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={formData.tax_rate}
                        onChange={(e) =>
                          setFormData({ ...formData, tax_rate: toNumber(e.target.value) })
                        }
                        className="admin-input"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Client name *</label>
                    <input
                      required
                      value={formData.client_name}
                      onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Client email *</label>
                    <input
                      required
                      type="email"
                      value={formData.client_email}
                      onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Client phone</label>
                    <input
                      value={formData.client_phone}
                      onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Issue date *</label>
                    <input
                      required
                      type="date"
                      value={formData.issue_date}
                      onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Due date *</label>
                    <input
                      required
                      type="date"
                      value={formData.due_date}
                      onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label">Client address *</label>
                  <textarea
                    required
                    rows={3}
                    value={formData.client_address}
                    onChange={(e) => setFormData({ ...formData, client_address: e.target.value })}
                    className="admin-input"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-xl text-brand-ink">Line items</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          items: [
                            ...formData.items,
                            { description: "", quantity: 1, unit_price: 0, total_price: 0 },
                          ],
                        })
                      }
                      className="admin-btn-dark"
                    >
                      Add item
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.items.map((item, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 border border-[var(--border-soft)] rounded-sm bg-[var(--surface)]/50"
                      >
                        <div className="md:col-span-5">
                          <label className="admin-label">Description</label>
                          <input
                            required
                            value={item.description}
                            onChange={(e) => updateItem(index, "description", e.target.value)}
                            className="admin-input"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="admin-label">Qty</label>
                          <input
                            required
                            type="number"
                            min={0}
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, "quantity", e.target.value)}
                            className="admin-input"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="admin-label">Unit price</label>
                          <input
                            required
                            type="number"
                            min={0}
                            step="0.01"
                            value={item.unit_price}
                            onChange={(e) => updateItem(index, "unit_price", e.target.value)}
                            className="admin-input"
                          />
                        </div>
                        <div className="md:col-span-2 flex items-end">
                          <p className="w-full px-3 py-2.5 text-sm font-semibold text-brand-ink">
                            {money(item.total_price)}
                          </p>
                        </div>
                        <div className="md:col-span-1 flex items-end">
                          <button
                            type="button"
                            disabled={formData.items.length === 1}
                            onClick={() =>
                              setFormData({
                                ...formData,
                                items: formData.items.filter((_, i) => i !== index),
                              })
                            }
                            className="admin-btn-danger w-full disabled:opacity-40"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-sm bg-brand-black text-white p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">Subtotal</span>
                      <span>{money(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-white/60">
                        {formData.include_vat ? `VAT (${totals.tax_rate}%)` : "VAT"}
                      </span>
                      <span>{formData.include_vat ? money(totals.tax_amount) : "R0.00"}</span>
                    </div>
                    <div className="flex justify-between text-lg font-semibold border-t border-white/15 pt-2 text-brand-gold">
                      <span>Total</span>
                      <span>{money(totals.total_amount)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Notes</label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Terms & conditions</label>
                    <textarea
                      rows={3}
                      value={formData.terms_conditions}
                      onChange={(e) =>
                        setFormData({ ...formData, terms_conditions: e.target.value })
                      }
                      className="admin-input"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3 pt-2">
                  <button type="button" onClick={openPreviewFromForm} className="admin-btn-ghost">
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingInvoice(null);
                    }}
                    className="admin-btn-ghost"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="admin-btn-primary">
                    {saving ? "Saving…" : editingInvoice ? "Update invoice" : "Create invoice"}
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
                <div key={i} className="h-14 rounded-sm bg-black/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-brand-black text-brand-gold">
                    <tr>
                      {["Invoice", "Client", "VAT", "Amount", "Status", "Due", "Actions"].map(
                        (label) => (
                          <th
                            key={label}
                            className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em]"
                          >
                            {label}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {filtered.map((invoice) => {
                      const includeVat = Boolean(
                        invoice.include_vat ?? toNumber(invoice.tax_rate) > 0
                      );
                      return (
                        <tr key={invoice.id} className="hover:bg-[var(--surface)]/80">
                          <td className="px-4 py-4 text-sm font-semibold text-brand-ink">
                            {invoice.invoice_number}
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <div className="font-medium text-brand-ink">{invoice.client_name}</div>
                            <div className="text-[var(--text-secondary)]">{invoice.client_email}</div>
                          </td>
                          <td className="px-4 py-4 text-sm text-brand-ink">
                            {includeVat ? `${toNumber(invoice.tax_rate)}%` : "No VAT"}
                          </td>
                          <td className="px-4 py-4 text-sm font-semibold text-brand-ink">
                            {money(invoice.total_amount)}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-sm ${statusClass(
                                invoice.status
                              )}`}
                            >
                              {invoice.status}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm text-[var(--text-secondary)]">
                            {new Date(invoice.due_date).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-4 text-sm">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => openPreviewFromInvoice(invoice)}
                                className="admin-btn-ghost !py-1.5 !px-3"
                              >
                                Preview
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEdit(invoice)}
                                className="admin-btn-ghost !py-1.5 !px-3"
                              >
                                Edit
                              </button>
                              {invoice.status === "draft" && (
                                <button
                                  type="button"
                                  onClick={() => handleSendInvoice(invoice.id)}
                                  className="admin-btn-dark !py-1.5 !px-3"
                                >
                                  Send
                                </button>
                              )}
                              {invoice.status === "sent" && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkPaid(invoice.id)}
                                  className="admin-btn-dark !py-1.5 !px-3"
                                >
                                  Mark paid
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(invoice.id)}
                                className="admin-btn-danger !py-1.5 !px-3"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-[var(--border-soft)]">
                {filtered.map((invoice) => {
                  const includeVat = Boolean(
                    invoice.include_vat ?? toNumber(invoice.tax_rate) > 0
                  );
                  return (
                    <div key={invoice.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-brand-ink">{invoice.invoice_number}</p>
                          <p className="text-sm text-brand-ink mt-1 truncate">{invoice.client_name}</p>
                          <p className="text-xs text-[var(--text-secondary)] break-all">
                            {invoice.client_email}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 px-2.5 py-1 text-xs font-semibold rounded-sm ${statusClass(
                            invoice.status
                          )}`}
                        >
                          {invoice.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--text-secondary)]">
                        <span className="font-semibold text-brand-ink">
                          {money(invoice.total_amount)}
                        </span>
                        <span>{includeVat ? `VAT ${toNumber(invoice.tax_rate)}%` : "No VAT"}</span>
                        <span>Due {new Date(invoice.due_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openPreviewFromInvoice(invoice)}
                          className="admin-btn-ghost !py-1.5 !px-3"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(invoice)}
                          className="admin-btn-ghost !py-1.5 !px-3"
                        >
                          Edit
                        </button>
                        {invoice.status === "draft" && (
                          <button
                            type="button"
                            onClick={() => handleSendInvoice(invoice.id)}
                            className="admin-btn-dark !py-1.5 !px-3"
                          >
                            Send
                          </button>
                        )}
                        {invoice.status === "sent" && (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(invoice.id)}
                            className="admin-btn-dark !py-1.5 !px-3"
                          >
                            Mark paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(invoice.id)}
                          className="admin-btn-danger !py-1.5 !px-3"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <div className="text-center py-12">
                  <p className="font-display text-2xl text-brand-ink">No invoices in this filter</p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Create an invoice with or without VAT to get started.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {preview && <InvoicePreview data={preview} onClose={() => setPreview(null)} />}
    </AdminLayout>
  );
};

export default InvoicesAdmin;
