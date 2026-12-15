"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { twitchTime } from "@/lib/vod";

/** Evento para pular o player para um momento: `window.dispatchEvent(new CustomEvent(VOD_SEEK, { detail: 251 }))`. */
export const VOD_SEEK = "vod:seek";

/** Plataforma do vídeo e o id dele lá. */
export type VodSource = { kind: "youtube"; id: string } | { kind: "twitch"; id: string };

/**
 * Player (YouTube ou Twitch) que só carrega ao clicar: até lá mostra apenas
 * uma capa, para não pesar a página. Os botões de momento (VOD_SEEK)
 * recarregam o player no tempo pedido.
 */
export function VodPlayer({
  source,
  title,
  end,
  notice,
}: {
  source: VodSource;
  title: string;
  end?: number;
  /** Aviso sobre a capa (ex.: VOD só para inscritos). */
  notice?: string;
}) {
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

  const poster =
    source.kind === "youtube"
      ? `https://i.ytimg.com/vi/${source.id}/hqdefault.jpg`
      : "/images/brand/key-art.webp";

  return (
    <div ref={wrapper} className="surface relative aspect-video overflow-hidden">
      {start === null ? (
        <button
          type="button"
          onClick={() => setStart(0)}
          className="group absolute inset-0 grid place-items-center bg-cover bg-center"
          style={{ backgroundImage: `url(${poster})` }}
          aria-label={`Assistir: ${title}`}
        >
          <span className="absolute inset-0 bg-ink-950/45 transition-colors group-hover:bg-ink-950/30" />
          <span className="relative grid size-16 place-items-center rounded-full bg-gold-400 text-ink-950 shadow-lg transition-transform group-hover:scale-105">
            <Play aria-hidden className="ml-1 size-7 fill-current" />
          </span>
          {notice && (
            <span className="absolute inset-x-3 bottom-3 rounded-md bg-ink-950/80 px-3 py-2 text-pretty text-xs text-bone-200">
              {notice}
            </span>
          )}
        </button>
      ) : (
        <iframe
          key={start}
          src={embedUrl(source, start, end)}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      )}
    </div>
  );
}

function embedUrl(source: VodSource, start: number, end?: number): string {
  if (source.kind === "youtube") {
    const params = new URLSearchParams({ autoplay: "1", rel: "0" });
    if (start) params.set("start", String(start));
    if (end) params.set("end", String(end));
    return `https://www.youtube-nocookie.com/embed/${source.id}?${params}`;
  }
  // A Twitch exige o domínio da página em `parent`; como o player só carrega
  // depois do clique, `window` já existe aqui (vale para localhost e prévias).
  const params = new URLSearchParams({
    video: `v${source.id}`,
    parent: window.location.hostname,
    autoplay: "true",
  });
  if (start) params.set("time", twitchTime(start));
  return `https://player.twitch.tv/?${params}`;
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
