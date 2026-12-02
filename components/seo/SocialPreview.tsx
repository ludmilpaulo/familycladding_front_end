"use client";

export default function SocialPreview({
  title,
  description,
  image,
}: {
  title: string;
  description: string;
  image?: string;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white overflow-hidden max-w-md">
      <p className="text-xs uppercase tracking-wide text-slate-500 px-4 pt-3">Social preview</p>
      <div className="mt-2 aspect-[1.91/1] bg-slate-100 relative">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
            No OG image
          </div>
        )}
      </div>
      <div className="p-3 border-t border-slate-100">
        <p className="text-[11px] uppercase tracking-wide text-slate-400">familycladding.co.za</p>
        <p className="font-semibold text-slate-900 mt-1 line-clamp-2">{title || "Title"}</p>
        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
          {description || "Description"}
        </p>
      </div>
    </div>
  );
}
