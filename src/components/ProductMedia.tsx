"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/client";
import ProductImage from "./ProductImage";

type P = { id: number; art: string; name: string; image_url: string | null; video_url: string | null; weight_g: number; karat: number };

/** Photo principale et, si la pièce a été filmée, sa vidéo (au choix par vignettes). */
export default function ProductMedia({ p }: { p: P }) {
  const { d } = useI18n();
  const [view, setView] = useState<"photo" | "video">("photo");

  const box = "aspect-square overflow-hidden bg-cream";
  if (!p.video_url) {
    return <div className={box}><ProductImage {...p} /></div>;
  }

  const thumb = (active: boolean) =>
    `relative h-16 w-16 overflow-hidden border-2 transition sm:h-20 sm:w-20 ${active ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`;

  return (
    <div>
      <div className={`${box} ${view === "video" ? "bg-ink" : ""}`}>
        {view === "video" ? (
          <video
            key={p.video_url}
            src={p.video_url}
            className="h-full w-full object-contain"
            controls
            autoPlay
            muted
            playsInline
            preload="metadata"
            aria-label={`${d.product.video} — ${p.name}`}
          />
        ) : (
          <ProductImage {...p} />
        )}
      </div>
      <div className="mt-3 flex gap-3">
        <button type="button" className={thumb(view === "photo")} onClick={() => setView("photo")} aria-pressed={view === "photo"} aria-label={d.product.photo}>
          <ProductImage {...p} />
        </button>
        <button type="button" className={thumb(view === "video")} onClick={() => setView("video")} aria-pressed={view === "video"} aria-label={d.product.video}>
          <ProductImage {...p} />
          <span className="absolute inset-0 grid place-items-center bg-ink/45 text-white">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
          </span>
        </button>
        <button type="button" onClick={() => setView("video")} className="self-center text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase hover:text-ink">
          ▶ {d.product.watch}
        </button>
      </div>
    </div>
  );
}
