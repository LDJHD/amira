"use client";

import { useState } from "react";

/** Vidéo verticale (format TikTok) : la vignette ne charge la vidéo qu'au clic. */
export default function VideoCard({ src, cover, label, playLabel }: { src: string; cover: string | null; label: string; playLabel: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-[9/16] overflow-hidden bg-ink">
      {playing ? (
        <video src={src} className="h-full w-full object-cover" controls autoPlay playsInline preload="auto" aria-label={label} />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={`${playLabel} — ${label}`}>
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04]" loading="lazy" />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
          <span className="absolute start-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-ink shadow-lg transition group-hover:scale-110 rtl:translate-x-1/2">
            <svg viewBox="0 0 24 24" className="ms-0.5 h-6 w-6" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
