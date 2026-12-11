import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChartColumn, Gamepad2, LayoutGrid, Trophy, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { EditionLeaderboards } from "@/components/awards/EditionStats";
import { methodMeta, TONE_ICON } from "@/components/awards/method-meta";
import { HeroStage } from "@/components/layout/HeroStage";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { Container } from "@/components/ui/Container";
import { Cover } from "@/components/ui/Cover";
import { EntityName } from "@/components/ui/EntityName";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getEditions, getFeaturedCategory, getWinner, heldMethods } from "@/lib/awards";
import { plural } from "@/lib/format";
import { sectionHref, sections, type SectionKey } from "@/lib/site";
import { computeAllTimeStats, computeEditionStats } from "@/lib/stats";
import type { Edition } from "@/lib/types";
import { editionGaps } from "@data/editions";

const SECTION_ICON: Record<SectionKey, LucideIcon> = {
  categories: LayoutGrid,
  results: Trophy,
  games: Gamepad2,
  characters: UserRound,
  stats: ChartColumn,
};

/** Página inicial: o arquivo geral, com acesso a cada edição. */
export function ArchiveHome() {
  const editions = getEditions();
  const [latest, ...older] = editions;
  const all = computeAllTimeStats();

  const quickStats = [
    { value: editions.length, label: editions.length === 1 ? "Edição" : "Edições" },
    { value: all.totalCategories, label: "Categorias" },
    { value: all.totalNominations, label: "Indicações" },
    { value: all.uniqueGames, label: "Jogos" },
  ];

  const sectionInfo: Record<SectionKey, string> = {
    categories: plural(all.totalCategories, "categoria", "categorias"),
    results: "Vencedores por edição",
    games: plural(all.uniqueGames, "jogo indicado", "jogos indicados"),
    characters: plural(all.uniqueCharacters, "personagem indicado", "personagens indicados"),
    stats: "Recordes e rankings gerais",
  };

  return (
    <>
      {/* Abertura */}
      <section className="relative isolate overflow-hidden border-b border-bone-100/8 bg-[radial-gradient(ellipse_70%_80%_at_75%_20%,#2e1a0a_0%,transparent_70%)]">
        <HeroStage />
        <Container className="pb-14 pt-16 sm:pb-20 sm:pt-24">
          <div className="max-w-2xl">
            <p className="eyebrow animate-rise">
              Arquivo por Beatriz Faria · {editions.length > 1 ? `${editions.at(-1)!.year}–${latest.year}` : latest.year}
            </p>
            <h1 className="mt-5 font-display text-[clamp(4rem,13vw,9rem)] font-bold uppercase leading-[0.86] tracking-tight text-bone-50">
              Cellbit
              <span className="mt-1 block text-gold-300">Awards</span>
            </h1>
            <div className="mt-8 max-w-xl animate-rise [animation-delay:60ms]">
              <p className="text-pretty text-lg text-bone-100">
                A enciclopédia da premiação de jogos apresentada por Cellbit.
              </p>
              <p className="mt-3 text-pretty text-bone-300">
                Categorias, indicados e vencedores de todas as edições. Veja o arquivo completo ou escolha um ano.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={latest.href}
                  className="rounded-full bg-gold-300 px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-gold-200"
                >
                  Edição {latest.year}
                </Link>
                <Link
                  href="#edicoes"
                  className="rounded-full border border-bone-100/20 bg-ink-950/60 px-5 py-2.5 text-sm text-bone-100 transition-colors hover:border-gold-400/60 hover:text-gold-200"
                >
                  Todas as edições
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid animate-rise gap-6 [animation-delay:120ms] lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <dl className="grid grid-cols-2 border-y border-bone-100/10 sm:grid-cols-4">
              {quickStats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse gap-1 py-4 pr-3">
                  <dt className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-bone-400">{s.label}</dt>
                  <dd className="font-display text-5xl font-bold leading-none tabular-nums text-gold-200">{s.value}</dd>
                </div>
              ))}
            </dl>
            <SearchTrigger variant="hero" />
          </div>
        </Container>
      </section>

      {/* Edições */}
      <Container as="section" className="pt-20">
        <div id="edicoes" className="scroll-mt-24" />
        <SectionHeading
          eyebrow="Escolha um ano"
          title="Edições"
          description="Cada edição tem suas próprias categorias, indicados e vencedores."
        />
        <LatestEditionCard edition={latest} />
        {older.length > 0 && (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {older.map((e) => (
              <li key={e.year}>
                <EditionCard edition={e} />
              </li>
            ))}
          </ul>
        )}
        {editionGaps.length > 0 && (
          <ul className="mt-3 grid gap-3">
            {editionGaps.map((g) => (
              <li
                key={g.year}
                className="rounded-xl border border-dashed border-bone-100/10 px-5 py-4 text-sm text-bone-400"
              >
                <span className="mr-2 font-display text-lg text-bone-300">{g.year}</span>
                <span className="eyebrow mr-3">Sem edição</span>
                <p className="mt-1">
                  {g.reason}{" "}
                  <a
                    href={g.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-gold-300 underline-offset-2 hover:underline"
                  >
                    Fonte: {g.source.label}
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                </p>
              </li>
            ))}
          </ul>
        )}
      </Container>

      {/* Arquivo geral */}
      <Container as="section" className="pt-20">
        <SectionHeading
          eyebrow="Todas as edições"
          title="Explore o arquivo"
          description="Tudo reunido, de todos os anos. Use o seletor de edição no topo para filtrar por ano."
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {sections.map((s) => {
            const Icon = SECTION_ICON[s.key];
            return (
              <li key={s.key}>
                <Link
                  href={sectionHref(s.key)}
                  className="surface surface-interactive group flex h-full flex-col gap-6 p-5"
                >
                  <Icon aria-hidden className="size-5 text-gold-300" />
                  <span>
                    <span className="flex items-center justify-between font-display text-2xl font-bold uppercase text-bone-50 group-hover:text-gold-200">
                      {s.label}
                      <ArrowRight aria-hidden className="size-4 text-bone-500 transition-colors group-hover:text-gold-300" />
                    </span>
                    <span className="mt-1 block text-sm text-bone-400">{sectionInfo[s.key]}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>

      {/* Recordes */}
      <Container as="section" className="pt-20">
        <SectionHeading
          eyebrow="Somando todas as edições"
          title="Recordes"
          action={{ href: sectionHref("stats"), label: "Estatísticas gerais" }}
        />
        <EditionLeaderboards stats={all} />
      </Container>

    </>
  );
}

function editionFacts(edition: Edition) {
  const stats = computeEditionStats(edition);
  return [
    plural(stats.totalCategories, "categoria", "categorias"),
    plural(stats.totalNominations, "indicação", "indicações"),
    plural(stats.uniqueGames, "jogo", "jogos"),
  ].join(" · ");
}

/** A edição mais recente, em destaque, com os vencedores da categoria principal. */
function LatestEditionCard({ edition }: { edition: Edition }) {
  const featured = getFeaturedCategory(edition);
  return (
    <article className="surface relative overflow-hidden p-6 sm:p-8" aria-labelledby={`edicao-${edition.year}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 size-[32rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold-500)_14%,transparent),transparent_65%)]"
      />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <p className="eyebrow">Mais recente</p>
          <h3 id={`edicao-${edition.year}`} className="mt-3">
            <Link href={edition.href} className="group inline-flex items-end gap-3">
              <span className="font-display text-8xl font-bold leading-[0.8] text-gold-300 transition-colors group-hover:text-gold-200 sm:text-9xl">
                {edition.year}
              </span>
              <ArrowUpRight aria-hidden className="mb-1 size-6 text-bone-500 transition-colors group-hover:text-gold-300" />
            </Link>
          </h3>
          <p className="mt-4 text-sm text-bone-400">{editionFacts(edition)}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href={edition.href}
              className="rounded-full bg-gold-300 px-4 py-2 text-sm font-semibold text-ink-950 transition-colors hover:bg-gold-200"
            >
              Ver edição
            </Link>
            {(["categories", "results", "stats"] as const).map((key) => (
              <Link
                key={key}
                href={sectionHref(key, edition.year)}
                className="rounded-full border border-bone-100/15 px-4 py-2 text-sm text-bone-200 transition-colors hover:border-gold-400/50 hover:text-gold-200"
              >
                {sections.find((s) => s.key === key)!.label}
              </Link>
            ))}
          </div>
        </div>

        {featured && (
          <div>
            <p className="eyebrow mb-4">
              <Link href={featured.href} className="hover:text-gold-200">
                {featured.name}
              </Link>
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {heldMethods(featured, edition.votingMethods).map((m) => {
                const winner = getWinner(featured, m.id);
                const meta = methodMeta(m);
                return (
                  <li key={m.id} className="flex items-center gap-4 rounded-xl border border-bone-100/8 bg-ink-950/40 p-3">
                    {winner ? (
                      <Cover name={winner.name} image={winner.image} kind={winner.kind} size="sm" className="aspect-[2/3] w-16 shrink-0" />
                    ) : (
                      <div className="aspect-[2/3] w-16 shrink-0 rounded-md border border-dashed border-bone-100/15" />
                    )}
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs text-bone-400">
                        <meta.icon aria-hidden className={`size-3.5 ${TONE_ICON[meta.tone]}`} />
                        {m.name}
                      </p>
                      {winner ? (
                        <Link href={winner.href} className="mt-1 block font-display text-xl font-bold leading-tight text-bone-50 hover:text-gold-200">
                          <EntityName name={winner.name} />
                        </Link>
                      ) : (
                        <p className="mt-1 text-sm text-bone-400">Não registrado</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

/** Cartão de uma edição anterior. */
function EditionCard({ edition }: { edition: Edition }) {
  const featured = getFeaturedCategory(edition);
  return (
    <Link href={edition.href} className="surface surface-interactive group flex h-full flex-col gap-4 p-6">
      <div className="flex items-start justify-between">
        <span className="font-display text-6xl font-bold leading-none text-gold-300 transition-colors group-hover:text-gold-200">
          {edition.year}
        </span>
        <ArrowUpRight aria-hidden className="size-5 text-bone-500 transition-colors group-hover:text-gold-300" />
      </div>
      <p className="text-sm text-bone-400">{editionFacts(edition)}</p>
      {featured && (
        <dl className="mt-auto flex flex-col gap-1 border-t border-bone-100/8 pt-4 text-sm">
          {heldMethods(featured, edition.votingMethods).map((m) => {
            const w = getWinner(featured, m.id);
            const meta = methodMeta(m);
            return (
              <div key={m.id} className="flex items-center gap-1.5">
                <dt className="flex items-center gap-1.5 text-bone-400">
                  <meta.icon aria-hidden className={`size-3.5 ${TONE_ICON[meta.tone]}`} />
                  {featured.name} · {meta.short}:
                </dt>
                <dd className="text-bone-100">{w ? <EntityName name={w.name} /> : "não registrado"}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </Link>
  );
}
