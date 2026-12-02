"use client";

import React, { useState } from "react";
import { Link } from "@/i18n/routing";
import { FaStar } from "react-icons/fa";
import { postTestimonial } from "@/useAPI/fetchData";

const ReviewPage: React.FC = () => {
  const [author, setAuthor] = useState("");
  const [position, setPosition] = useState("");
  const [company, setCompany] = useState("");
  const [content, setContent] = useState("");
  const [stars, setStars] = useState(5);
  const [image, setImage] = useState<File | null>(null);
  const [hoverStar, setHoverStar] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !content.trim() || stars < 1) return;

    setSubmitting(true);
    setStatus("idle");
    try {
      const formData = new FormData();
      formData.append("author", author.trim());
      formData.append("position", position.trim());
      formData.append("company", company.trim());
      formData.append("content", content.trim());
      formData.append("stars", String(stars));
      if (image) formData.append("image", image);
      await postTestimonial(formData);
      setStatus("success");
      setAuthor("");
      setPosition("");
      setCompany("");
      setContent("");
      setStars(5);
      setImage(null);
    } catch (err) {
      console.error(err);
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-sm border border-[var(--border-soft)] bg-[#fcfbf8] px-3.5 py-3 text-sm text-brand-ink placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[rgba(201,162,39,0.45)] focus:border-brand-gold transition";

  return (
    <div className="bg-stone-sheen min-h-screen">
      <section className="page-hero pt-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_15%,rgba(201,162,39,0.22),transparent_42%)]" />
        <div className="page-hero-inner !pt-12 !pb-16 relative z-10">
          <p className="eyebrow">Client voice</p>
          <div className="gold-rule mt-4 mb-5" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl">
            Leave a review
          </h1>
          <p className="mt-5 text-white/75 text-lg max-w-2xl">
            Thank you for working with Family Cladding. Share your experience so future clients can
            see the craftsmanship and care we bring to every façade.
          </p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-custom max-w-2xl">
          {status === "success" ? (
            <div className="rounded-sm border border-brand-gold/40 bg-white p-8 md:p-10 shadow-soft text-center">
              <p className="eyebrow">Thank you</p>
              <div className="gold-rule mx-auto mt-4 mb-5" />
              <h2 className="font-display text-3xl text-brand-ink">Review received</h2>
              <p className="mt-4 text-[var(--text-secondary)]">
                Your feedback has been submitted and will appear on the site once approved by our
                team.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <button
                  type="button"
                  className="btn-accent"
                  onClick={() => setStatus("idle")}
                >
                  Submit another
                </button>
                <Link href="/" className="btn-primary">
                  Back to home
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-sm border border-[var(--border-soft)] bg-white p-6 md:p-8 shadow-soft space-y-5"
            >
              <div>
                <h2 className="font-display text-3xl text-brand-ink">Your feedback</h2>
                <div className="gold-rule mt-3 mb-3" />
                <p className="text-sm text-[var(--text-secondary)]">
                  Fields marked * are required. Photo is optional.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-ink mb-2">Rating *</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = (hoverStar || stars) >= value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        onMouseEnter={() => setHoverStar(value)}
                        onMouseLeave={() => setHoverStar(0)}
                        onClick={() => setStars(value)}
                        className="p-1"
                      >
                        <FaStar
                          className={`text-2xl transition-colors ${
                            active ? "text-brand-gold" : "text-neutral-300"
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-sm text-[var(--text-secondary)]">{stars}/5</span>
                </div>
              </div>

              <div>
                <label htmlFor="author" className="block text-sm font-semibold text-brand-ink mb-2">
                  Your name *
                </label>
                <input
                  id="author"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className={fieldClass}
                  placeholder="Full name"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="position" className="block text-sm font-semibold text-brand-ink mb-2">
                    Role / title
                  </label>
                  <input
                    id="position"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className={fieldClass}
                    placeholder="Homeowner, architect…"
                  />
                </div>
                <div>
                  <label htmlFor="company" className="block text-sm font-semibold text-brand-ink mb-2">
                    Company
                  </label>
                  <input
                    id="company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className={fieldClass}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="content" className="block text-sm font-semibold text-brand-ink mb-2">
                  Your review *
                </label>
                <textarea
                  id="content"
                  required
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className={`${fieldClass} resize-y min-h-[140px]`}
                  placeholder="Tell others about the materials, installation quality, communication…"
                />
              </div>

              <div>
                <label htmlFor="photo" className="block text-sm font-semibold text-brand-ink mb-2">
                  Photo <span className="font-normal text-[var(--text-secondary)]">(optional)</span>
                </label>
                <input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-[var(--text-secondary)] file:mr-3 file:py-2 file:px-3 file:rounded-sm file:border-0 file:bg-brand-black file:text-brand-gold file:text-sm file:font-semibold"
                />
              </div>

              {status === "error" && (
                <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  Something went wrong sending your review. Please try again or email
                  info@familycladding.co.za.
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
                <p className="text-xs text-[var(--text-secondary)]">
                  Reviews are moderated before appearing on the website.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-accent w-full sm:w-auto justify-center disabled:opacity-60"
                >
                  {submitting ? "Sending…" : "Submit review"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export default ReviewPage;
