"use client";

import React, { useState } from "react";
import { FiBriefcase, FiMail, FiMapPin, FiMessageSquare, FiPhone, FiTag, FiUser } from "react-icons/fi";
import { submitContactForm } from "@/useAPI/fetchData";
import { trackEvent } from "@/components/seo/Analytics";

const fieldClass =
  "w-full rounded-sm border border-[var(--border-soft)] bg-[#fcfbf8] px-3.5 py-3 text-sm text-brand-ink placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[rgba(201,162,39,0.45)] focus:border-brand-gold transition";

const ContactForm: React.FC = () => {
  const [formData, setFormData] = useState({
    subject: "",
    name: "",
    email: "",
    company: "",
    address: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (status !== "idle") setStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus("idle");

    try {
      await submitContactForm(formData);
      trackEvent("generate_lead", { form: "contact" });
      setFormData({
        subject: "",
        name: "",
        email: "",
        company: "",
        address: "",
        phone: "",
        message: "",
      });
      setStatus("success");
    } catch (error) {
      console.error("Error submitting form:", error);
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="subject" className="block text-sm font-semibold text-brand-ink mb-2">
            Subject
          </label>
          <div className="relative">
            <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
            <input
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={`${fieldClass} pl-10`}
              placeholder="Quote request, site visit, materials…"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-brand-ink mb-2">
            Full name
          </label>
          <div className="relative">
            <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`${fieldClass} pl-10`}
              placeholder="Your name"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-brand-ink mb-2">
            Email
          </label>
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={`${fieldClass} pl-10`}
              placeholder="you@company.com"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-semibold text-brand-ink mb-2">
            Phone
          </label>
          <div className="relative">
            <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              className={`${fieldClass} pl-10`}
              placeholder="+27 …"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="company" className="block text-sm font-semibold text-brand-ink mb-2">
            Company <span className="font-normal text-[var(--text-secondary)]">(optional)</span>
          </label>
          <div className="relative">
            <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
            <input
              id="company"
              name="company"
              value={formData.company}
              onChange={handleChange}
              className={`${fieldClass} pl-10`}
              placeholder="Studio, developer, or homeowner"
            />
          </div>
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-semibold text-brand-ink mb-2">
            Project location <span className="font-normal text-[var(--text-secondary)]">(optional)</span>
          </label>
          <div className="relative">
            <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gold" />
            <input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className={`${fieldClass} pl-10`}
              placeholder="City / suburb / site address"
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-semibold text-brand-ink mb-2">
          Project brief
        </label>
        <div className="relative">
          <FiMessageSquare className="absolute left-3 top-3.5 text-brand-gold" />
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            className={`${fieldClass} pl-10 min-h-[140px] resize-y`}
            placeholder="Tell us about materials, scope, drawings, and preferred timing…"
            required
          />
        </div>
      </div>

      {status === "success" && (
        <div className="rounded-sm border border-brand-gold/40 bg-[rgba(201,162,39,0.08)] px-4 py-3 text-sm text-brand-ink">
          Thank you — your message was sent. We typically respond within one business day.
        </div>
      )}

      {status === "error" && (
        <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          Something went wrong sending your message. Please try again or call us directly.
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <p className="text-xs text-[var(--text-secondary)]">
          By submitting, you agree we may contact you about this enquiry.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn-accent w-full sm:w-auto sm:min-w-[180px] justify-center disabled:opacity-60"
        >
          {submitting ? "Sending…" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
};

export default ContactForm;
