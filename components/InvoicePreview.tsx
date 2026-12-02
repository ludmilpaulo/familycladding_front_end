"use client";

import React, { useEffect, useState } from "react";
import { mediaUrl } from "@/lib/config";
import { INVOICE_BRAND } from "@/lib/invoiceBrand";

export type PreviewItem = {
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export type InvoicePreviewData = {
  invoice_number?: string;
  client_name: string;
  client_email: string;
  client_address: string;
  client_phone?: string;
  issue_date: string;
  due_date: string;
  include_vat: boolean;
  tax_rate: number;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  terms_conditions?: string;
  items: PreviewItem[];
  status?: string;
};

const money = (value: number | string) => {
  const n = typeof value === "string" ? parseFloat(value) : value;
  return `R${(Number.isFinite(n) ? n : 0).toFixed(2)}`;
};

type Props = {
  data: InvoicePreviewData;
  onClose?: () => void;
  printable?: boolean;
};

const InvoicePreview: React.FC<Props> = ({ data, onClose, printable = true }) => {
  const brand = INVOICE_BRAND;
  const [logo, setLogo] = useState<string>(brand.logoSrc);
  const handlePrint = () => window.print();

  useEffect(() => {
    // Prefer the official brand mark from media, with local public fallback.
    const preferred = mediaUrl("/media/b.png");
    const probe = new Image();
    probe.onload = () => setLogo(preferred);
    probe.onerror = () => setLogo(brand.logoSrc);
    probe.src = preferred;
  }, [brand.logoSrc]);

  return (
    <div
      className={
        printable
          ? "fixed inset-0 z-[60] bg-black/60 flex items-start justify-center overflow-y-auto p-4 print:p-0 print:bg-white print:static"
          : ""
      }
    >
      <div className="bg-white w-full max-w-3xl my-6 shadow-2xl print:shadow-none print:my-0 print:max-w-none print:static">
        {printable && (
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 px-4 sm:px-6 py-4 border-b border-[var(--border-soft)] bg-brand-black text-white print:hidden">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-brand-gold">Preview</p>
              <h3 className="font-display text-xl">Invoice preview</h3>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <button type="button" onClick={handlePrint} className="admin-btn-primary !py-2 justify-center">
                Print / Save PDF
              </button>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="admin-btn-ghost !bg-transparent !text-white !border-white/20 !py-2 justify-center"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        )}

        <div className="print:static">
          {/* Brand header */}
          <div className="bg-brand-black text-white px-4 sm:px-8 py-6 sm:py-7 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_10%,rgba(201,162,39,0.25),transparent_45%)]" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo || brand.logoSrc}
                  alt={brand.companyName}
                  width={72}
                  height={72}
                  className="h-[72px] w-[72px] object-contain bg-white rounded-sm border border-brand-gold/50 p-1.5 print:bg-white"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src.endsWith(brand.logoSrc)) return;
                    img.src = brand.logoSrc;
                  }}
                />
                <div>
                  <p className="font-display text-2xl sm:text-3xl tracking-tight text-brand-gold">
                    {brand.companyName}
                  </p>
                  <p className="text-xs uppercase tracking-[0.18em] text-white/70 mt-1">
                    {brand.tagline}
                  </p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs uppercase tracking-[0.2em] text-brand-gold font-semibold">
                  Invoice
                </p>
                <p className="text-xl font-semibold mt-1">{data.invoice_number || "Draft"}</p>
                {data.status && (
                  <p className="text-xs mt-1 uppercase tracking-wide text-white/55">{data.status}</p>
                )}
              </div>
            </div>
          </div>

          <div className="p-8 print:p-6 text-stone-800">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-6 border-b border-[var(--border-soft)] pb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-brand-gold-deep font-semibold">
                  From
                </p>
                <p className="text-sm text-stone-600 mt-2">{brand.addressLine1}</p>
                <p className="text-sm text-stone-600">{brand.addressLine2}</p>
                <p className="text-sm text-stone-600 mt-2">
                  {brand.email} · {brand.phone}
                </p>
              </div>
              <div className="text-left sm:text-right text-sm">
                <p>
                  <span className="text-stone-500">Issue:</span>{" "}
                  <span className="font-medium text-stone-900">{data.issue_date}</span>
                </p>
                <p className="mt-1">
                  <span className="text-stone-500">Due:</span>{" "}
                  <span className="font-medium text-stone-900">{data.due_date}</span>
                </p>
                <p className="mt-2 font-medium text-brand-gold-deep">
                  {data.include_vat ? `VAT included (${data.tax_rate}%)` : "VAT not applicable"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.14em] text-brand-gold-deep font-semibold">
                Bill to
              </p>
              <p className="font-semibold text-stone-900 mt-2">{data.client_name}</p>
              <p className="text-sm whitespace-pre-line text-stone-600">{data.client_address}</p>
              <p className="text-sm text-stone-600">{data.client_email}</p>
              {data.client_phone && <p className="text-sm text-stone-600">{data.client_phone}</p>}
            </div>

            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-brand-black text-left">
                    <th className="py-2 pr-3 font-semibold">Description</th>
                    <th className="py-2 px-3 font-semibold text-right">Qty</th>
                    <th className="py-2 px-3 font-semibold text-right">Unit</th>
                    <th className="py-2 pl-3 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item, index) => (
                    <tr key={index} className="border-b border-stone-100">
                      <td className="py-3 pr-3">{item.description || "—"}</td>
                      <td className="py-3 px-3 text-right">{Number(item.quantity)}</td>
                      <td className="py-3 px-3 text-right">{money(item.unit_price)}</td>
                      <td className="py-3 pl-3 text-right">{money(item.total_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-end">
              <div className="w-full max-w-xs space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{money(data.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{data.include_vat ? `VAT (${data.tax_rate}%)` : "VAT"}</span>
                  <span>{data.include_vat ? money(data.tax_amount) : "R0.00"}</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t-2 border-brand-black pt-2 text-stone-900">
                  <span>Total</span>
                  <span className="text-brand-gold-deep">{money(data.total_amount)}</span>
                </div>
              </div>
            </div>

            {/* Payment information */}
            <div className="mt-8 rounded-sm border border-brand-gold/40 bg-[var(--surface)] p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-brand-gold-deep font-semibold">
                Payment information
              </p>
              <div className="gold-rule mt-3 mb-4" />
              <dl className="grid sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-stone-500">Bank</dt>
                  <dd className="mt-1 font-semibold text-stone-900">{brand.payment.bank}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">Name</dt>
                  <dd className="mt-1 font-semibold text-stone-900">{brand.payment.accountName}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">Account</dt>
                  <dd className="mt-1 font-semibold text-stone-900 tracking-wide">
                    {brand.payment.accountNumber}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-xs text-stone-500">
                Please use the invoice number as your payment reference.
              </p>
            </div>

            {(data.notes || data.terms_conditions) && (
              <div className="mt-8 grid sm:grid-cols-2 gap-6 text-sm text-stone-600">
                {data.notes && (
                  <div>
                    <p className="font-semibold text-stone-900 mb-1">Notes</p>
                    <p className="whitespace-pre-line">{data.notes}</p>
                  </div>
                )}
                {data.terms_conditions && (
                  <div>
                    <p className="font-semibold text-stone-900 mb-1">Terms</p>
                    <p className="whitespace-pre-line">{data.terms_conditions}</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-10 pt-5 border-t border-[var(--border-soft)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-stone-500">
              <p>
                Thank you for choosing {brand.companyName}.
              </p>
              <p className="uppercase tracking-[0.14em] text-brand-gold-deep">
                {brand.tagline}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
