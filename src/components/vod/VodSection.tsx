import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatDate } from "@/lib/format";
import type { Edition } from "@/lib/types";
import { formatTimestamp, vodLink } from "@/lib/vod";
import { VodLayout } from "./VodLayout";
import { VodPlayer, VodSeekButton } from "./VodPlayer";

/** Vídeo da cerimônia na página da edição, com os momentos de cada categoria. */
export function VodSection({ edition }: { edition: Edition }) {
  const vod = edition.vod;
  if (!vod) return null;
  const title = vod.title ?? `${edition.name} ${edition.year}`;
  const timed = edition.categories.filter((c) => c.vodTimestamps);
  const methodName = Object.fromEntries(edition.votingMethods.map((m) => [m.id, m.name]));

  return (
    <>
      <div id="video" className="scroll-mt-24" />
      <SectionHeading
        eyebrow={[vod.channel, vod.date && formatDate(vod.date)].filter(Boolean).join(" · ") || "Vídeo"}
        title="Assista à cerimônia"
      />
      <VodLayout
        moments={
          timed.length > 0 ? (
            <ol className="flex flex-col divide-y divide-bone-100/8">
              {timed.map((c) => {
                const t = c.vodTimestamps!;
                return (
                  <li key={c.id} className="py-2.5">
                    <p className="text-sm text-bone-100">{c.name}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {t.nominees !== undefined && (
                        <VodSeekButton seconds={t.nominees} label={`${c.name}: indicados, em ${formatTimestamp(t.nominees)}`}>
                          Indicados {formatTimestamp(t.nominees)}
                        </VodSeekButton>
                      )}
                      {Object.entries(t.winners ?? {}).map(([m, s]) => (
                        <VodSeekButton key={m} seconds={s} label={`${c.name}: ${methodName[m] ?? m}, em ${formatTimestamp(s)}`}>
                          {shortMethod(methodName[m] ?? m)} {formatTimestamp(s)}
                        </VodSeekButton>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : null
        }
        footer={
          <>
            <a
              href={vodLink(vod.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-gold-300 underline-offset-2 hover:underline"
            >
              {vod.youtubeId ? "Abrir no YouTube" : title}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </a>
            {vod.end && (
              <span className="text-xs text-bone-500">A premiação vai até {formatTimestamp(vod.end)}.</span>
            )}
            {vod.note && <p className="basis-full text-pretty text-xs text-bone-400">{vod.note}</p>}
          </>
        }
      >
        {vod.youtubeId ? <VodPlayer youtubeId={vod.youtubeId} title={title} end={vod.end} /> : null}
      </VodLayout>
    </>
  );
}

/** "Votação do Chat" → "Chat"; "Escolha do Cellbit" → "Cellbit". */
function shortMethod(name: string): string {
  return name.split(" ").at(-1) ?? name;
}
