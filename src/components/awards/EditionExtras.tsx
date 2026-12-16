import Link from "next/link";
import { Award, Play } from "lucide-react";
import { Cover } from "@/components/ui/Cover";
import { EntityName } from "@/components/ui/EntityName";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatTimestamp, vodLink } from "@/lib/vod";
import type { Edition } from "@/lib/types";

function VodLink({ edition, seconds, label }: { edition: Edition; seconds?: number; label: string }) {
  if (!edition.vod || seconds === undefined) return null;
  return (
    <a
      href={vodLink(edition.vod.url, seconds)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs text-bone-400 hover:text-gold-300"
    >
      <Play aria-hidden className="size-3 fill-current text-gold-300" />
      {label} <span className="font-mono">{formatTimestamp(seconds)}</span>
    </a>
  );
}

/**
 * Prêmios extras (citados fora da cerimônia) e categorias registradas só em
 * texto (ex.: memes). Não entram nas listas de jogos nem nas estatísticas.
 */
export function EditionExtras({ edition }: { edition: Edition }) {
  const { extraAwards, textCategories } = edition;
  if (!extraAwards.length && !textCategories.length) return null;
  const methodName = Object.fromEntries(edition.votingMethods.map((m) => [m.id, m.name]));

  return (
    <>
      {extraAwards.length > 0 && (
        <div>
          <div id="outros-premios" className="scroll-mt-24" />
          <SectionHeading
            eyebrow="Fora da cerimônia"
            title="Outros prêmios"
            description="Prêmios citados no vídeo, na faixa do vencedor de outra categoria. Não houve apresentação de indicados nem votação registrada."
          />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {extraAwards.map((a) => (
              <li key={a.name} className="surface flex items-center gap-4 p-4">
                <Cover
                  name={a.winner.name}
                  image={a.winner.image}
                  kind={a.winner.kind}
                  size="sm"
                  className="aspect-[2/3] w-12 shrink-0"
                />
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-bone-400">
                    <Award aria-hidden className="size-3.5 text-gold-300" />
                    {a.name}
                  </p>
                  <Link href={a.winner.href} className="font-display text-xl leading-tight text-bone-50 hover:text-gold-200">
                    <EntityName name={a.winner.name} />
                  </Link>
                  <VodLink edition={edition} seconds={a.vodTimestamp} label="No vídeo" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {textCategories.length > 0 && (
        <div className={extraAwards.length ? "mt-14" : ""}>
          <div id="categorias-de-memes" className="scroll-mt-24" />
          <SectionHeading
            eyebrow="Só para registro"
            title="Categorias de memes"
            description="Também fizeram parte da premiação, mas não são de jogos: ficam fora das listas e das estatísticas do arquivo."
          />
          <ul className="grid gap-3 md:grid-cols-2">
            {textCategories.map((c) => (
              <li key={c.id} className="rounded-xl border border-dashed border-bone-100/12 p-5">
                <h3 className="font-display text-2xl text-bone-50">{c.name}</h3>
                <dl className="mt-3 flex flex-col gap-1 text-sm">
                  {Object.entries(c.winners).map(([m, w]) => (
                    <div key={m} className="flex gap-2">
                      <dt className="text-bone-400">{methodName[m] ?? m}:</dt>
                      <dd className="text-gold-200">{w ?? "não registrado"}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-sm text-bone-400">Indicados: {c.nominees.join(", ")}.</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                  <VodLink edition={edition} seconds={c.vodTimestamps?.nominees} label="Indicados" />
                  {Object.entries(c.vodTimestamps?.winners ?? {}).map(([m, s]) => (
                    <VodLink key={m} edition={edition} seconds={s} label={methodName[m] ?? m} />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
