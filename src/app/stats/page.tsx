import type { Metadata } from "next";
import Link from "next/link";
import {
  EditionLeaderboards,
  MethodBreakdown,
  StatsSummary,
  SweepsAndSplits,
} from "@/components/awards/EditionStats";
import { methodMeta, TONE_ICON } from "@/components/awards/method-meta";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EntityName } from "@/components/ui/EntityName";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getLatestEdition, KIND_LABEL } from "@/lib/awards";
import { computeEditionStats } from "@/lib/stats";

const edition = getLatestEdition();

export const metadata: Metadata = {
  title: `Estatísticas ${edition.year}`,
  description: `Estatísticas do ${edition.name} ${edition.year}: indicações, vitórias por modalidade, rankings e vitórias duplas.`,
  alternates: { canonical: "/stats" },
};

export default function StatsPage() {
  const stats = computeEditionStats(edition);
  const methods = edition.votingMethods;
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Estatísticas" }]} />
      <SectionHeading
        as="h1"
        eyebrow={`${edition.name} ${edition.year}`}
        title="Estatísticas"
        description="Todos os números desta página são calculados automaticamente a partir dos dados da edição."
      />

      <div className="flex flex-col gap-3">
        <StatsSummary stats={stats} />
        <MethodBreakdown stats={stats} />
        <EditionLeaderboards stats={stats} />
        <SweepsAndSplits stats={stats} edition={edition} />
      </div>

      <section className="mt-20" aria-labelledby="todos">
        <SectionHeading
          id="todos"
          eyebrow={`${stats.uniqueNominees} indicados únicos`}
          title="Todos os indicados"
          description="Ordenados por número de indicações e, em seguida, de vitórias."
        />
        <div className="surface overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <caption className="sr-only">Indicações e vitórias de cada indicado</caption>
            <thead className="border-b border-bone-100/8 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-bone-400">
              <tr>
                <th scope="col" className="px-5 py-3 font-normal">#</th>
                <th scope="col" className="px-5 py-3 font-normal">Indicado</th>
                <th scope="col" className="px-5 py-3 text-right font-normal">Indicações</th>
                {methods.map((m) => {
                  const meta = methodMeta(m);
                  return (
                    <th key={m.id} scope="col" className="px-5 py-3 text-right font-normal">
                      <span className="inline-flex items-center gap-1.5">
                        <meta.icon aria-hidden className={`size-3.5 ${TONE_ICON[meta.tone]}`} />
                        {meta.short}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {[...stats.mostNominated]
                .sort(
                  (a, b) =>
                    b.tally.nominations - a.tally.nominations ||
                    b.tally.totalWins - a.tally.totalWins ||
                    a.entity.name.localeCompare(b.entity.name, "pt-BR"),
                )
                .map(({ entity, tally }, i) => (
                  <tr key={`${entity.kind}-${entity.id}`} className="border-b border-bone-100/6 last:border-0 hover:bg-ink-800">
                    <td className="px-5 py-3 font-mono text-xs tabular-nums text-bone-500">{i + 1}</td>
                    <th scope="row" className="px-5 py-3 font-normal">
                      <Link href={entity.href} className="text-bone-100 hover:text-gold-200">
                        <EntityName name={entity.name} />
                      </Link>
                      <span className="ml-2 text-xs text-bone-500">{KIND_LABEL[entity.kind].singular}</span>
                    </th>
                    <td className="px-5 py-3 text-right tabular-nums text-bone-100">{tally.nominations}</td>
                    {methods.map((m) => (
                      <td key={m.id} className="px-5 py-3 text-right tabular-nums text-bone-300">
                        {tally.winsByMethod[m.id] || <span className="text-bone-500">–</span>}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </Container>
  );
}
