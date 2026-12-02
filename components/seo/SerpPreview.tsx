"use client";

export default function SerpPreview({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url: string;
}) {
  const displayTitle = title.length > 60 ? `${title.slice(0, 57)}…` : title;
  const displayDesc =
    description.length > 155 ? `${description.slice(0, 152)}…` : description;

  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">Google preview</p>
      <p className="text-sm text-emerald-800 truncate">{url}</p>
      <p className="text-xl text-[#1a0dab] leading-snug mt-1">{displayTitle || "Page title"}</p>
      <p className="text-sm text-slate-600 mt-1">{displayDesc || "Meta description appears here."}</p>
    </div>
  );
}
