"use client";

import React from "react";
import AdminLayout from "@/components/AdminLayout";
import CRUDTable from "@/components/CRUDTable";
import ReviewSharePanel from "@/components/ReviewSharePanel";
import { mediaUrl } from "@/lib/config";

const TestimonialsAdmin: React.FC = () => {
  const columns = [
    { key: "id", label: "ID" },
    { key: "author", label: "Author" },
    { key: "company", label: "Company" },
    { key: "stars", label: "Rating" },
    {
      key: "is_approved",
      label: "Status",
      render: (value: boolean) => (
        <span
          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-sm ${
            value ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"
          }`}
        >
          {value ? "Published" : "Pending"}
        </span>
      ),
    },
    {
      key: "image",
      label: "Photo",
      render: (value: string) =>
        value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={mediaUrl(value)}
            alt="Testimonial author"
            className="w-12 h-12 object-cover rounded-full"
          />
        ) : (
          <span className="text-[var(--text-secondary)] text-sm">No photo</span>
        ),
    },
    {
      key: "content",
      label: "Review",
      render: (value: string) => (
        <div className="max-w-xs truncate" title={value}>
          {value || "No content"}
        </div>
      ),
    },
  ];

  const formFields = [
    { key: "author", label: "Author name", type: "text" as const, required: true },
    { key: "position", label: "Position", type: "text" as const },
    { key: "company", label: "Company", type: "text" as const },
    { key: "content", label: "Review content", type: "textarea" as const, required: true },
    { key: "stars", label: "Rating (1-5)", type: "number" as const, required: true },
    {
      key: "is_approved",
      label: "Status",
      type: "select" as const,
      options: [
        { value: "true", label: "Published" },
        { value: "false", label: "Pending approval" },
      ],
    },
    { key: "image", label: "Author photo", type: "file" as const, uploadName: "image" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <p className="eyebrow !text-brand-gold-deep">Reputation</p>
          <div className="gold-rule mt-3 mb-3" />
          <h1 className="font-display text-3xl text-brand-ink">Testimonials</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Invite clients to leave reviews, then approve them for the website.
          </p>
        </div>

        <ReviewSharePanel />

        <CRUDTable
          endpoint="/info/testimonials/"
          title="Client reviews"
          columns={columns}
          formFields={formFields}
          hideHeader
          emptyTitle="No reviews yet"
          emptyHint="Share the review link above, or add a testimonial manually."
        />
      </div>
    </AdminLayout>
  );
};

export default TestimonialsAdmin;
