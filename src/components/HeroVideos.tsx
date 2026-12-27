"use client";

import { useEffect, useRef, useState } from "react";

type Clip = { src: string; poster: string };

/**
 * Accueil : Amira présente ses bijoux dès l'arrivée sur le site.
 * La vidéo principale démarre seule, sans le son (règle des navigateurs) ; un bouton active le son.
 * La seconde vidéo tourne en vignette : un clic l'échange avec la principale.
 */
export default function HeroVideos({ clips, label, soundOn, soundOff, other }: { clips: Clip[]; label: string; soundOn: string; soundOff: string; other: string }) {
  const [main, setMain] = useState(0);
  const [muted, setMuted] = useState(true);
  const mainRef = useRef<HTMLVideoElement>(null);
  const second = clips.length > 1 ? (main + 1) % clips.length : -1;

  useEffect(() => {
    const v = mainRef.current;
    if (!v) return;
    v.muted = muted;
    v.play().catch(() => {});
  }, [main, muted]);

  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[340px] md:max-w-[330px] lg:max-w-[350px]">
      <div className="absolute -inset-3 border border-gold/50 sm:-inset-4" aria-hidden />
      <div className="relative aspect-[9/16] overflow-hidden bg-ink shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
        <video
          key={clips[main].src}
          ref={mainRef}
          src={clips[main].src}
          poster={clips[main].poster}
          className="h-full w-full object-cover"
          autoPlay
          muted={muted}
          loop
          playsInline
          preload="auto"
          aria-label={label}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-ink/70 to-transparent p-4 pb-10">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-ivory uppercase">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" /></span>
            <span dir="ltr">@amira_aldahab</span>
          </p>
          <p className="mt-1 text-sm text-ivory/85">{label}</p>
        </div>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="absolute end-3 bottom-3 flex items-center gap-2 rounded-full bg-ink/70 px-3 py-2 text-xs font-semibold text-ivory backdrop-blur transition hover:bg-ink"
          aria-pressed={!muted}
        >
          {muted ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.7-2.7-1.4-1.4-2.7 2.7-2.7-2.7-1.4 1.4 2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" /></svg>
          )}
          {muted ? soundOn : soundOff}
        </button>
      </div>

      {second >= 0 && (
        <button
          type="button"
          onClick={() => setMain(second)}
          className="group absolute -start-6 bottom-10 w-[34%] overflow-hidden border-2 border-gold bg-ink shadow-xl sm:-start-12 md:-start-16"
          aria-label={other}
          title={other}
        >
          <video key={clips[second].src} src={clips[second].src} poster={clips[second].poster} className="aspect-[9/16] w-full object-cover transition duration-500 group-hover:scale-105" autoPlay muted loop playsInline preload="metadata" aria-hidden tabIndex={-1} />
          <span className="absolute inset-0 grid place-items-center bg-ink/20 transition group-hover:bg-ink/0">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ivory/90 text-ink"><svg viewBox="0 0 24 24" className="ms-0.5 h-4 w-4" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z" /></svg></span>
          </span>
        </button>
      )}
    </div>
  );
}
