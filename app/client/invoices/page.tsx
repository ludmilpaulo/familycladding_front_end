"use client";

import React, { useEffect, useState } from "react";
import ClientLayout from "@/components/ClientLayout";
import InvoicePreview, { InvoicePreviewData } from "@/components/InvoicePreview";
import { ClientInvoice, clientAPI } from "@/lib/clientAPI";

const toNumber = (value: string | number | undefined) => {
  const n = typeof value === "string" ? parseFloat(value) : Number(value);
  return Number.isFinite(n) ? n : 0;
};

const money = (value: string | number) => `R${toNumber(value).toFixed(2)}`;

const toPreview = (invoice: ClientInvoice): InvoicePreviewData => ({
  invoice_number: invoice.invoice_number,
  client_name: invoice.client_name,
  client_email: invoice.client_email,
  client_address: invoice.client_address,
  client_phone: invoice.client_phone,
  issue_date: invoice.issue_date,
  due_date: invoice.due_date,
  include_vat: Boolean(invoice.include_vat ?? toNumber(invoice.tax_rate) > 0),
  tax_rate: toNumber(invoice.tax_rate),
  subtotal: toNumber(invoice.subtotal),
  tax_amount: toNumber(invoice.tax_amount),
  total_amount: toNumber(invoice.total_amount),
  notes: invoice.notes,
  terms_conditions: invoice.terms_conditions,
  status: invoice.status,
  items: (invoice.items || []).map((item) => ({
    description: item.description,
    quantity: toNumber(item.quantity),
    unit_price: toNumber(item.unit_price),
    total_price: toNumber(item.total_price ?? toNumber(item.quantity) * toNumber(item.unit_price)),
  })),
});

export default function ClientInvoicesPage() {
  const [invoices, setInvoices] = useState<ClientInvoice[]>([]);
  const [preview, setPreview] = useState<InvoicePreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clientAPI
      .invoices()
      .then(setInvoices)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load invoices"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <ClientLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Billing</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Your invoices</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Invoices emailed to your account address appear here (drafts are hidden).
          </p>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-black/5 animate-pulse rounded-sm" />
              ))}
            </div>
          ) : invoices.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-display text-2xl text-brand-ink">No invoices yet</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                When an invoice is sent to your email, it will show in this list.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-brand-black text-brand-gold">
                    <tr>
                      {["Invoice", "Status", "Amount", "Due", ""].map((label) => (
                        <th
                          key={label || "actions"}
                          className="px-4 py-3 text-left text-[11px] uppercase tracking-[0.12em]"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="px-4 py-3 text-sm font-semibold text-brand-ink">
                          {invoice.invoice_number}
                        </td>
                        <td className="px-4 py-3 text-sm capitalize">{invoice.status}</td>
                        <td className="px-4 py-3 text-sm font-semibold">
                          {money(invoice.total_amount)}
                        </td>
                        <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                          {new Date(invoice.due_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <button
                            type="button"
                            className="admin-btn-ghost !py-1.5 !px-3"
                            onClick={() => setPreview(toPreview(invoice))}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-[var(--border-soft)]">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="p-4 space-y-3">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-brand-ink">{invoice.invoice_number}</p>
                        <p className="text-sm text-[var(--text-secondary)] capitalize">
                          {invoice.status} · due {new Date(invoice.due_date).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="font-semibold text-brand-ink">{money(invoice.total_amount)}</p>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setPreview(toPreview(invoice))}
                    >
                      View invoice
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {preview && <InvoicePreview data={preview} onClose={() => setPreview(null)} />}
    </ClientLayout>
  );
}
