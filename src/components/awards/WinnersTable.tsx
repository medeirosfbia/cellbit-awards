import Link from "next/link";
import { EntityName } from "@/components/ui/EntityName";
import { getWinner, isHeld } from "@/lib/awards";
import { padNumber } from "@/lib/format";
import type { Category, VotingMethod } from "@/lib/types";
import { methodMeta, TONE_ICON } from "./method-meta";

/** Tabela de vencedores: uma linha por categoria, uma coluna por modalidade. */
export function WinnersTable({
  categories,
  methods,
  caption,
}: {
  categories: Category[];
  methods: VotingMethod[];
  caption: string;
}) {
  return (
    <div className="surface overflow-hidden">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden border-b border-bone-100/8 md:table-header-group">
          <tr>
            <th scope="col" className="px-5 py-3 font-mono text-[0.6875rem] font-normal uppercase tracking-[0.16em] text-bone-400">
              Categoria
            </th>
            {methods.map((m) => {
              const meta = methodMeta(m);
              return (
                <th key={m.id} scope="col" className="px-5 py-3 font-mono text-[0.6875rem] font-normal uppercase tracking-[0.16em] text-bone-400">
                  <span className="inline-flex items-center gap-1.5">
                    <meta.icon aria-hidden className={`size-3.5 ${TONE_ICON[meta.tone]}`} />
                    {m.name}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => {
            const winners = methods.map((m) => getWinner(category, m.id));
            const sweep =
              methods.length > 1 &&
              winners.every((w) => w) &&
              new Set(winners.map((w) => w!.id)).size === 1;
            return (
              <tr
                key={category.id}
                className="flex flex-col gap-2 border-b border-bone-100/6 px-5 py-4 last:border-0 md:table-row md:p-0"
              >
                <th scope="row" className="font-normal md:px-5 md:py-4">
                  <Link href={category.href} className="group inline-flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-gold-500">
                      {padNumber(category.position)}
                    </span>
                    <span className="font-display text-xl text-bone-50 transition-colors group-hover:text-gold-200">
                      {category.name}
                    </span>
                  </Link>
                </th>
                {methods.map((m, i) => {
                  const winner = winners[i];
                  const meta = methodMeta(m);
                  return (
                    <td key={m.id} className="flex items-baseline gap-2 md:table-cell md:px-5 md:py-4">
                      <span className="inline-flex w-20 shrink-0 items-center gap-1.5 text-xs text-bone-400 md:hidden">
                        <meta.icon aria-hidden className={`size-3.5 ${TONE_ICON[meta.tone]}`} />
                        {meta.short}
                      </span>
                      {winner ? (
                        <Link
                          href={winner.href}
                          className={`transition-colors hover:text-gold-200 ${sweep ? "text-gold-200" : "text-bone-100"}`}
                        >
                          <EntityName name={winner.name} />
                        </Link>
                      ) : isHeld(category, m.id) ? (
                        <span className="italic text-bone-500">Não registrado</span>
                      ) : (
                        <span className="text-bone-500">Sem votação</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
