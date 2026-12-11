import Link from "next/link";
import { StatCard } from "@/components/ui/StatCard";
import { EntityName } from "@/components/ui/EntityName";
import { plural } from "@/lib/format";
import type { EditionStats } from "@/lib/stats";
import type { VotingMethod } from "@/lib/types";
import { SweepBadge } from "./Badges";
import { Leaderboard } from "./Leaderboard";
import { methodMeta, TONE_ICON } from "./method-meta";

export function StatsSummary({ stats }: { stats: EditionStats }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard value={stats.totalCategories} label="Categorias" />
      <StatCard value={stats.totalNominations} label="Indicações" />
      <StatCard value={stats.uniqueGames} label="Jogos únicos" />
      <StatCard value={stats.uniqueCharacters} label="Personagens" />
    </dl>
  );
}

/** Vitórias por modalidade, com resultados pendentes. */
export function MethodBreakdown({ stats }: { stats: EditionStats }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {stats.methods.map(({ method, registered, pending, notHeld }) => {
        const meta = methodMeta(method);
        const total = registered + pending;
        return (
          <div key={method.id} className="surface p-5">
            <div className="flex items-center gap-2 text-sm text-bone-200">
              <meta.icon aria-hidden className={`size-4 ${TONE_ICON[meta.tone]}`} />
              {method.name}
            </div>
            <p className="mt-4 font-display text-5xl leading-none tabular-nums text-bone-50">
              {registered}
              <span className="text-2xl text-bone-500">/{total}</span>
            </p>
            <p className="mt-2 text-xs text-bone-400">
              {plural(registered, "vitória registrada", "vitórias registradas")}
              {pending > 0 && ` · ${plural(pending, "resultado não registrado", "resultados não registrados")}`}
              {notHeld > 0 && ` · ${plural(notHeld, "categoria sem esta modalidade", "categorias sem esta modalidade")}`}
            </p>
            <div className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
              {Array.from({ length: total }, (_, i) => (
                <span
                  key={i}
                  className={`flex-1 ${i < registered ? (meta.tone === "gold" ? "bg-gold-400" : "bg-silver-300") : "bg-ink-600"}`}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function EditionLeaderboards({ stats }: { stats: EditionStats }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Leaderboard
        title="Mais indicações"
        items={stats.mostNominated.filter((r) => r.tally.nominations > 1)}
        value={(r) => r.tally.nominations}
        unit={["indicação", "indicações"]}
      />
      <Leaderboard
        title="Mais vitórias (todas as modalidades)"
        items={stats.mostWins}
        value={(r) => r.tally.totalWins}
        unit={["vitória", "vitórias"]}
      />
    </div>
  );
}

/** Categorias com o mesmo vencedor em todas as modalidades e com decisões divididas. */
export function SweepsAndSplits({
  stats,
  methods,
  showYear = false,
}: {
  stats: EditionStats;
  methods: VotingMethod[];
  /** Mostra o ano junto da categoria (visão com todas as edições). */
  showYear?: boolean;
}) {
  const label = (c: { name: string; editionYear: number }) =>
    showYear ? `${c.name} · ${c.editionYear}` : c.name;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <section className="surface p-5 sm:p-6" aria-label="Vitórias em todas as modalidades">
        <h3 className="eyebrow mb-1">Venceram pelo Chat e pelo Cellbit</h3>
        <p className="mb-5 text-sm text-bone-400">
          {plural(stats.sweeps.length, "categoria", "categorias")} com o mesmo vencedor nas duas modalidades.
        </p>
        <ul className="flex flex-col gap-3">
          {stats.sweeps.map(({ category, nominee }) => (
            <li key={`${category.editionYear}-${category.id}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-bone-100/6 pb-3 last:border-0 last:pb-0">
              <div className="min-w-0">
                <Link href={nominee.href} className="text-bone-50 hover:text-gold-200">
                  <EntityName name={nominee.name} />
                </Link>
                <Link href={category.href} className="block text-xs text-bone-400 hover:text-gold-300">
                  {label(category)}
                </Link>
              </div>
              <SweepBadge methods={methods} />
            </li>
          ))}
        </ul>
      </section>
      <section className="surface p-5 sm:p-6" aria-label="Decisões divididas">
        <h3 className="eyebrow mb-1">Decisões divididas</h3>
        <p className="mb-5 text-sm text-bone-400">
          {plural(stats.splitDecisions.length, "categoria", "categorias")} em que Chat e Cellbit escolheram vencedores diferentes.
        </p>
        <ul className="flex flex-col gap-3">
          {stats.splitDecisions.map((category) => (
            <li key={`${category.editionYear}-${category.id}`} className="border-b border-bone-100/6 pb-3 last:border-0 last:pb-0">
              <Link href={category.href} className="text-bone-50 hover:text-gold-200">
                {label(category)}
              </Link>
              <dl className="mt-1 flex flex-col gap-0.5 text-xs text-bone-300">
                {methods.map((m) => {
                  const id = category.winners[m.id];
                  const n = category.nominees.find((x) => x.id === id);
                  const meta = methodMeta(m);
                  return (
                    <div key={m.id} className="flex items-center gap-1.5">
                      <dt className="flex items-center gap-1.5 text-bone-400">
                        <meta.icon aria-hidden className={`size-3 ${TONE_ICON[meta.tone]}`} />
                        {meta.short}:
                      </dt>
                      <dd>{n?.name}</dd>
                    </div>
                  );
                })}
              </dl>
            </li>
          ))}
        </ul>
        {stats.pendingResults.length > 0 && (
          <p className="mt-5 border-t border-bone-100/8 pt-4 text-xs text-bone-400">
            Não incluídas por terem resultado não registrado:{" "}
            {stats.pendingResults.map(({ category, method }, i) => (
              <span key={`${category.editionYear}-${category.id}-${method.id}`}>
                {i > 0 && ", "}
                <Link href={category.href} className="text-bone-200 hover:text-gold-300">
                  {label(category)}
                </Link>{" "}
                ({method.name})
              </span>
            ))}
            .
          </p>
        )}
      </section>
    </div>
  );
}
