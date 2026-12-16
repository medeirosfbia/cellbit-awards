import Link from "next/link";
import { Cover } from "@/components/ui/Cover";
import { EntityName } from "@/components/ui/EntityName";
import { plural } from "@/lib/format";
import { tallyNominations } from "@/lib/stats";
import type { Entity, VotingMethod } from "@/lib/types";
import { GenreFilter } from "./GenreFilter";
import { methodMeta, TONE_ICON } from "./method-meta";

/** Grade de jogos ou personagens com contagem de indicações e vitórias. */
export function EntityGrid({
  entities,
  methods,
  year,
  genresOf,
}: {
  entities: Entity[];
  methods: VotingMethod[];
  /** Conta só as indicações desta edição. Sem ano: todas as edições. */
  year?: number;
  /** Com esta função, a grade ganha um filtro por gênero. */
  genresOf?: (id: string) => string[];
}) {
  const cards = entities.map((entity) => {
        const nominations = year
          ? entity.nominations.filter((n) => n.editionYear === year)
          : entity.nominations;
        const tally = tallyNominations(nominations, methods);
        const years = [...new Set(entity.nominations.map((n) => n.editionYear))];
        return {
          id: entity.id,
          genres: genresOf?.(entity.id) ?? [],
          card: (
            <Link href={entity.href} className="surface surface-interactive group flex h-full items-center gap-4 p-3">
              <Cover name={entity.name} image={entity.image} kind={entity.kind} size="sm" className="aspect-[2/3] w-12 shrink-0" />
              <div className="min-w-0">
                <EntityName name={entity.name} className="block text-pretty text-bone-50 transition-colors group-hover:text-gold-200" />
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-bone-400">
                  <span>{plural(tally.nominations, "indicação", "indicações")}</span>
                  {!year && <span className="font-mono text-[0.6875rem] text-bone-500">{years.join(" · ")}</span>}
                  {methods.map((m) => {
                    const wins = tally.winsByMethod[m.id] ?? 0;
                    if (!wins) return null;
                    const meta = methodMeta(m);
                    return (
                      <span key={m.id} className="inline-flex items-center gap-1">
                        <meta.icon aria-hidden className={`size-3 ${TONE_ICON[meta.tone]}`} />
                        {wins}
                        <span className="sr-only">
                          {wins === 1 ? " vitória" : " vitórias"} em {m.name}
                        </span>
                      </span>
                    );
                  })}
                </p>
              </div>
            </Link>
          ),
        };
      });
  if (genresOf) return <GenreFilter items={cards} />;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <li key={c.id}>{c.card}</li>
      ))}
    </ul>
  );
}
