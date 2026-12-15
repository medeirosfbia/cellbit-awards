import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatDate } from "@/lib/format";
import type { Edition } from "@/lib/types";
import { formatTimestamp, vodLink } from "@/lib/vod";
import { VodLayout } from "./VodLayout";
import { VodPlayer, VodSeekButton, type VodSource } from "./VodPlayer";

/** Vídeo da cerimônia na página da edição, com os momentos de cada categoria. */
export function VodSection({ edition }: { edition: Edition }) {
  const vod = edition.vod;
  if (!vod) return null;
  const title = vod.title ?? `${edition.name} ${edition.year}`;
  const timed = edition.categories.filter((c) => c.vodTimestamps);
  const methodName = Object.fromEntries(edition.votingMethods.map((m) => [m.id, m.name]));
  const source: VodSource | null = vod.youtubeId
    ? { kind: "youtube", id: vod.youtubeId }
    : vod.twitchId
      ? { kind: "twitch", id: vod.twitchId }
      : null;
  const where = source?.kind === "youtube" ? "no YouTube" : source?.kind === "twitch" ? "na Twitch" : null;
  const subscribersNotice = vod.subscribersOnly
    ? `VOD exclusivo para inscritos${where ? ` ${where}` : ""}. Se o vídeo não carregar aqui, abra o link${where ? ` ${where}` : ""}.`
    : undefined;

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
              {where ? `Abrir ${where}` : title}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </a>
            {vod.end && (
              <span className="text-xs text-bone-500">A premiação vai até {formatTimestamp(vod.end)}.</span>
            )}
            {subscribersNotice && (
              <p className="basis-full text-pretty text-xs text-bone-400">{subscribersNotice}</p>
            )}
            {vod.note && <p className="basis-full text-pretty text-xs text-bone-400">{vod.note}</p>}
          </>
        }
      >
        {source ? <VodPlayer source={source} title={title} end={vod.end} notice={subscribersNotice} /> : null}
      </VodLayout>
    </>
  );
}

/** "Votação do Chat" → "Chat"; "Escolha do Cellbit" → "Cellbit". */
function shortMethod(name: string): string {
  return name.split(" ").at(-1) ?? name;
}
