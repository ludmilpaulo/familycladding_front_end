"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  FaCheck,
  FaCopy,
  FaEnvelope,
  FaFacebookF,
  FaLinkedinIn,
  FaShareAlt,
  FaTelegramPlane,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";
import { fetchAboutUsData } from "@/useAPI/fetchData";

const DEFAULT_MESSAGE =
  "Hi! We'd love your feedback on our cladding work. Please leave a short review for Family Cladding here:";

type AboutSocials = {
  facebook?: string | null;
  twitter?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
  whatsapp?: string | null;
  email?: string | null;
};

const ReviewSharePanel: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [customMessage, setCustomMessage] = useState(DEFAULT_MESSAGE);
  const [socials, setSocials] = useState<AboutSocials>({});

  const reviewUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return (process.env.NEXT_PUBLIC_SITE_URL || "https://familycladding.co.za").replace(/\/$/, "") + "/review";
    }
    return `${window.location.origin}/review`;
  }, []);

  useEffect(() => {
    fetchAboutUsData()
      .then((data) => {
        if (!data) return;
        setSocials({
          facebook: data.facebook,
          twitter: data.twitter,
          instagram: data.instagram,
          linkedin: data.linkedin,
          whatsapp: data.whatsapp,
          email: data.email,
        });
      })
      .catch(() => undefined);
  }, []);

  const shareText = `${customMessage.trim()} ${reviewUrl}`.trim();
  const encodedText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(reviewUrl);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(reviewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this review link:", reviewUrl);
    }
  };

  const openShare = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const whatsappNumber = (() => {
    const raw = socials.whatsapp || "";
    const digits = raw.replace(/\D/g, "");
    if (digits) return digits;
    return "27734260258";
  })();

  const buildMailto = (to?: string) => {
    const name = inviteName.trim();
    const greeting = name ? `Hi ${name},` : "Hi,";
    const body = `${greeting}\n\n${customMessage.trim()}\n\n${reviewUrl}\n\nThank you,\nFamily Cladding`;
    const subject = encodeURIComponent("We'd love your review — Family Cladding");
    const target = to || inviteEmail.trim();
    return `mailto:${target}?subject=${subject}&body=${encodeURIComponent(body)}`;
  };

  const channels = [
    {
      key: "email",
      label: "Email",
      icon: FaEnvelope,
      onClick: () => {
        window.location.href = buildMailto();
      },
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      icon: FaWhatsapp,
      onClick: () => openShare(`https://wa.me/?text=${encodedText}`),
    },
    {
      key: "facebook",
      label: "Facebook",
      icon: FaFacebookF,
      onClick: () =>
        openShare(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`),
    },
    {
      key: "twitter",
      label: "X / Twitter",
      icon: FaTwitter,
      onClick: () => openShare(`https://twitter.com/intent/tweet?text=${encodedText}`),
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      icon: FaLinkedinIn,
      onClick: () =>
        openShare(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`),
    },
    {
      key: "telegram",
      label: "Telegram",
      icon: FaTelegramPlane,
      onClick: () => openShare(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`),
    },
  ];

  return (
    <div className="admin-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow !text-brand-gold-deep inline-flex items-center gap-2">
            <FaShareAlt /> Request reviews
          </p>
          <div className="gold-rule mt-3 mb-3" />
          <h2 className="font-display text-2xl sm:text-3xl text-brand-ink">
            Share review link with clients
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl">
            Send the public review page by email or social media. New submissions stay pending until
            you approve them below.
          </p>
        </div>
      </div>

      <div>
        <label className="admin-label">Public review link</label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input readOnly className="admin-input font-mono text-xs sm:text-sm" value={reviewUrl} />
          <button type="button" className="admin-btn-dark justify-center whitespace-nowrap" onClick={copyLink}>
            {copied ? (
              <>
                <FaCheck /> Copied
              </>
            ) : (
              <>
                <FaCopy /> Copy link
              </>
            )}
          </button>
        </div>
      </div>

      <div>
        <label className="admin-label">Invite message</label>
        <textarea
          className="admin-input min-h-[88px]"
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="admin-label">Client name (optional)</label>
          <input
            className="admin-input"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            placeholder="e.g. Thandi"
          />
        </div>
        <div>
          <label className="admin-label">Client email (for mailto)</label>
          <input
            type="email"
            className="admin-input"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="client@email.com"
          />
        </div>
      </div>

      <div>
        <p className="admin-label mb-2">Share on</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <button
                key={channel.key}
                type="button"
                onClick={channel.onClick}
                className="admin-btn-ghost justify-center !px-3"
              >
                <Icon className="text-brand-gold" />
                {channel.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-sm border border-[var(--border-soft)] bg-[var(--surface)] p-4">
        <p className="admin-label mb-2">Quick WhatsApp to your business number</p>
        <button
          type="button"
          className="admin-btn-primary"
          onClick={() =>
            openShare(`https://wa.me/${whatsappNumber}?text=${encodedText}`)
          }
        >
          <FaWhatsapp /> Open WhatsApp chat
        </button>
        {(socials.facebook || socials.instagram || socials.twitter) && (
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            Company profiles:
            {socials.facebook ? (
              <>
                {" "}
                <a href={socials.facebook} target="_blank" rel="noreferrer" className="text-brand-gold-deep underline">
                  Facebook
                </a>
              </>
            ) : null}
            {socials.instagram ? (
              <>
                {" "}
                ·{" "}
                <a href={socials.instagram} target="_blank" rel="noreferrer" className="text-brand-gold-deep underline">
                  Instagram
                </a>
              </>
            ) : null}
            {socials.twitter ? (
              <>
                {" "}
                ·{" "}
                <a href={socials.twitter} target="_blank" rel="noreferrer" className="text-brand-gold-deep underline">
                  X
                </a>
              </>
            ) : null}
            <span className="block mt-1">
              Instagram does not support direct web share — copy the link and paste it in a story or DM.
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default ReviewSharePanel;
