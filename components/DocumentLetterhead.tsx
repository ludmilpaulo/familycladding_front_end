"use client";

import React from "react";
import { INVOICE_BRAND } from "@/lib/invoiceBrand";

type Props = {
  title: string;
  bodyHtml: string;
  signerName?: string;
  signatureData?: string;
  signedAt?: string | null;
};

const DocumentLetterhead: React.FC<Props> = ({
  title,
  bodyHtml,
  signerName,
  signatureData,
  signedAt,
}) => {
  const brand = INVOICE_BRAND;

  return (
    <div className="bg-white border border-[var(--border-soft)] shadow-soft print:shadow-none print:border-0">
      <div className="bg-brand-black text-white px-4 sm:px-8 py-5 sm:py-6 flex items-center gap-3 sm:gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logoSrc}
          alt={brand.companyName}
          className="h-12 w-12 sm:h-14 sm:w-14 object-contain bg-white rounded-sm p-1 shrink-0"
        />
        <div className="min-w-0">
          <p className="font-display text-xl sm:text-2xl text-brand-gold">{brand.companyName}</p>
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.16em] text-white/70">{brand.tagline}</p>
        </div>
      </div>

      <div className="px-4 sm:px-8 py-3 border-b border-[var(--border-soft)] text-xs text-[var(--text-secondary)] flex flex-wrap gap-x-4 gap-y-1">
        <span>{brand.addressLine1}, {brand.addressLine2}</span>
        <span>{brand.phone}</span>
        <span className="break-all">{brand.email}</span>
      </div>

      <div className="px-4 sm:px-8 py-6 sm:py-8 min-h-[20rem] sm:min-h-[28rem]">
        <h1 className="font-display text-2xl sm:text-3xl text-brand-ink mb-5 sm:mb-6">{title}</h1>
        <div
          className="rich-content prose prose-neutral max-w-none text-[var(--text-secondary)] leading-relaxed
            [&_h1]:font-display [&_h2]:font-display [&_h3]:font-display
            [&_h1]:text-brand-ink [&_h2]:text-brand-ink [&_h3]:text-brand-ink"
          dangerouslySetInnerHTML={{ __html: bodyHtml || "<p></p>" }}
        />

        {(signatureData || signerName) && (
          <div className="mt-10 pt-6 border-t border-[var(--border-soft)]">
            <p className="text-xs uppercase tracking-[0.14em] text-brand-gold-deep font-semibold mb-3">
              Signature
            </p>
            {signatureData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={signatureData} alt="Signature" className="h-20 object-contain" />
            ) : null}
            <p className="mt-2 font-semibold text-brand-ink">{signerName}</p>
            {signedAt && (
              <p className="text-xs text-[var(--text-secondary)]">
                Signed {new Date(signedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="px-4 sm:px-8 py-4 bg-[var(--surface)] border-t border-[var(--border-soft)] text-xs text-[var(--text-secondary)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="font-semibold text-brand-ink">{brand.companyName}</p>
          <p>
            {brand.addressLine1}, {brand.addressLine2}
          </p>
          <p className="break-all">
            {brand.phone} · {brand.email}
          </p>
        </div>
        <p className="uppercase tracking-[0.14em] text-brand-gold-deep">
          {brand.tagline}
        </p>
      </div>
    </div>
  );
};

export default DocumentLetterhead;
