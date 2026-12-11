"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

/** Evento para pular o player para um momento: `window.dispatchEvent(new CustomEvent(VOD_SEEK, { detail: 251 }))`. */
export const VOD_SEEK = "vod:seek";

/**
 * Player do YouTube que só carrega ao clicar: até lá mostra apenas a
 * miniatura, para não pesar a página (o player completo tem ~1 MB).
 */
export function VodPlayer({ youtubeId, title, end }: { youtubeId: string; title: string; end?: number }) {
  const [start, setStart] = useState<number | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onSeek = (e: Event) => {
      const seconds = (e as CustomEvent<number>).detail;
      setStart(seconds);
      wrapper.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    window.addEventListener(VOD_SEEK, onSeek);
    return () => window.removeEventListener(VOD_SEEK, onSeek);
  }, []);

  const params = new URLSearchParams({ autoplay: "1", rel: "0" });
  if (start) params.set("start", String(start));
  if (end) params.set("end", String(end));

  return (
    <div ref={wrapper} className="surface relative aspect-video overflow-hidden">
      {start === null ? (
        <button
          type="button"
          onClick={() => setStart(0)}
          className="group absolute inset-0 grid place-items-center bg-cover bg-center"
          style={{ backgroundImage: `url(https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg)` }}
          aria-label={`Assistir: ${title}`}
        >
          <span className="absolute inset-0 bg-ink-950/45 transition-colors group-hover:bg-ink-950/30" />
          <span className="relative grid size-16 place-items-center rounded-full bg-gold-400 text-ink-950 shadow-lg transition-transform group-hover:scale-105">
            <Play aria-hidden className="ml-1 size-7 fill-current" />
          </span>
        </button>
      ) : (
        <iframe
          key={start}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?${params}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      )}
    </div>
  );
}

/** Botão que leva o player da página para um momento do vídeo. */
export function VodSeekButton({ seconds, label, children }: { seconds: number; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(VOD_SEEK, { detail: seconds }))}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded-md border border-bone-100/10 px-2 py-1 font-mono text-xs text-bone-300 transition-colors hover:border-gold-300/40 hover:text-gold-300"
    >
      <Play aria-hidden className="size-3 fill-current" />
      {children}
    </button>
  );
}
