import { Play } from "lucide-react";
import type { Category, Edition } from "@/lib/types";
import { formatTimestamp, vodLink } from "@/lib/vod";

/** Links para os momentos da categoria no vídeo da cerimônia (abrem no YouTube). */
export function VodMoments({ category, edition }: { category: Category; edition: Edition }) {
  const vod = edition.vod;
  const t = category.vodTimestamps;
  if (!vod || !t) return null;
  const methodName = Object.fromEntries(edition.votingMethods.map((m) => [m.id, m.name]));
  const moments: [string, number][] = [
    ...(t.nominees !== undefined ? [["Indicados", t.nominees] as [string, number]] : []),
    ...Object.entries(t.winners ?? {}).map(([m, s]) => [`Vencedor · ${methodName[m] ?? m}`, s] as [string, number]),
  ];
  if (!moments.length) return null;

  return (
    <section aria-labelledby="no-video" className="mt-12">
      <h2 id="no-video" className="eyebrow mb-4">
        Na cerimônia
      </h2>
      <ul className="flex flex-wrap gap-2">
        {moments.map(([label, s]) => (
          <li key={label}>
            <a
              href={vodLink(vod.url, s)}
              target="_blank"
              rel="noopener noreferrer"
              className="surface surface-interactive inline-flex items-center gap-2 px-3.5 py-2 text-sm text-bone-200"
            >
              <Play aria-hidden className="size-3.5 fill-current text-gold-300" />
              {label}
              <span className="font-mono text-xs text-bone-400">{formatTimestamp(s)}</span>
            </a>
          </li>
        ))}
      </ul>
      {vod.subscribersOnly && (
        <p className="mt-3 max-w-2xl text-pretty text-xs text-bone-400">
          VOD exclusivo para inscritos{vod.twitchId ? " na Twitch" : ""}.
        </p>
      )}
      {vod.note && <p className="mt-3 max-w-2xl text-pretty text-xs text-bone-400">{vod.note}</p>}
    </section>
  );
}
