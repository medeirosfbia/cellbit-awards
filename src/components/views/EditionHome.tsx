import Link from "next/link";
import { CategoryCard } from "@/components/awards/CategoryCard";
import { EditionLeaderboards, MethodBreakdown } from "@/components/awards/EditionStats";
import { MethodLegend } from "@/components/awards/MethodLegend";
import { WinnerSpotlight } from "@/components/awards/WinnerSpotlight";
import { WinnersTable } from "@/components/awards/WinnersTable";
import { BrandMark } from "@/components/layout/BrandMark";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getFeaturedCategory } from "@/lib/awards";
import { computeEditionStats } from "@/lib/stats";
import type { Edition } from "@/lib/types";

/** Visão geral de uma edição (página inicial e /editions/[ano]). */
export function EditionHome({ edition }: { edition: Edition }) {
  const stats = computeEditionStats(edition);
  const featured = getFeaturedCategory(edition);
  const methods = edition.votingMethods;
  const links = edition.isLatest
    ? { categories: "/categories", results: "/results", stats: "/stats" }
    : { categories: "#categorias", results: "#vencedores", stats: undefined };

  const quickStats = [
    { value: stats.totalCategories, label: "Categorias" },
    { value: stats.totalNominations, label: "Indicações" },
    { value: stats.uniqueGames, label: "Jogos" },
    { value: stats.uniqueCharacters, label: "Personagens" },
  ];

  return (
    <>
      {/* Abertura */}
      <section className="relative isolate overflow-hidden border-b border-bone-100/8 bg-[radial-gradient(ellipse_70%_80%_at_75%_20%,#2e1a0a_0%,transparent_70%)]">
        {/* Símbolo da premiação sob um holofote (vetorial: nítido em qualquer tela) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {/* feixe de luz vindo do alto */}
          <div className="absolute -top-24 right-[8%] h-[140%] w-[42rem] max-w-full origin-top bg-[conic-gradient(from_180deg_at_50%_0%,transparent_150deg,color-mix(in_oklab,var(--color-gold-300)_7%,transparent)_168deg,color-mix(in_oklab,var(--color-gold-300)_12%,transparent)_180deg,color-mix(in_oklab,var(--color-gold-300)_7%,transparent)_192deg,transparent_210deg)]" />
          {/* brilho atrás do símbolo */}
          <div className="absolute right-[6%] top-1/2 size-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold-400)_38%,transparent)_0%,color-mix(in_oklab,var(--color-gold-500)_14%,transparent)_35%,transparent_65%)] max-md:right-[-30%] max-md:opacity-50" />
          {/* palco: arco dourado na base */}
          <div className="absolute -bottom-[60%] left-1/2 h-[80%] w-[160%] -translate-x-1/2 rounded-[50%] border-t border-gold-400/30 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--color-gold-600)_22%,transparent),transparent_60%)]" />
          <div className="absolute inset-0 animate-fade">
            <BrandMark className="absolute right-[12%] top-1/2 h-[min(30rem,70%)] w-auto -translate-y-1/2 max-md:right-[-18%] max-md:top-[42%] max-md:h-[45%] max-md:opacity-[0.12] lg:right-[14%]" />
          </div>
        </div>

        <Container className="pb-14 pt-16 sm:pb-20 sm:pt-24">
          <div className="max-w-2xl">
            <p className="eyebrow animate-rise">Edição {edition.year} · Arquivo de resultados</p>
            <h1 className="mt-5 font-display text-[clamp(4rem,13vw,9rem)] font-bold uppercase leading-[0.86] tracking-tight text-bone-50">
              {edition.name}
              <span className="mt-1 block text-gold-300">{edition.year}</span>
            </h1>
            <div className="mt-8 max-w-xl animate-rise [animation-delay:60ms]">
              <p className="text-pretty text-lg text-bone-100">{edition.description}</p>
              <p className="mt-3 text-pretty text-bone-300">
                {stats.totalCategories} categorias, cada uma com seus indicados e dois
                reconhecimentos independentes: {methods.map((m) => m.name).join(" e ")}.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={links.categories}
                  className="rounded-full bg-gold-300 px-5 py-2.5 text-sm font-semibold text-ink-950 transition-colors hover:bg-gold-200"
                >
                  Explorar categorias
                </Link>
                <Link
                  href={links.results}
                  className="rounded-full border border-bone-100/20 bg-ink-950/60 px-5 py-2.5 text-sm text-bone-100 transition-colors hover:border-gold-400/60 hover:text-gold-200"
                >
                  Ver resultados
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 grid animate-rise gap-6 [animation-delay:120ms] lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <dl className="grid grid-cols-2 border-y border-bone-100/10 sm:grid-cols-4">
              {quickStats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse gap-1 py-4 pr-3">
                  <dt className="font-mono text-[0.625rem] uppercase tracking-[0.16em] text-bone-400">
                    {s.label}
                  </dt>
                  <dd className="font-display text-5xl font-bold leading-none tabular-nums text-gold-200">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
            <SearchTrigger variant="hero" />
          </div>
        </Container>
      </section>

      {/* Destaque: Jogo do Ano */}
      {featured && (
        <Container as="section" className="pt-20">
          <SectionHeading
            id="destaque"
            eyebrow="Categoria em destaque"
            title={featured.name}
            action={{ href: featured.href, label: "Ver indicados" }}
          />
          <WinnerSpotlight category={featured} methods={methods} />
        </Container>
      )}

      {/* Sobre */}
      <Container as="section" className="pt-20">
        <SectionHeading
          eyebrow="Sobre a premiação"
          title="Duas formas de vencer"
          description="Em cada categoria, o público e o apresentador escolhem seus vencedores separadamente. Um mesmo jogo pode levar os dois reconhecimentos."
        />
        <MethodLegend methods={methods} />
      </Container>

      {/* Categorias */}
      <Container as="section" className="pt-20">
        <div id="categorias" className="scroll-mt-24" />
        <SectionHeading
          eyebrow={`${stats.totalCategories} categorias`}
          title="Categorias"
          action={edition.isLatest ? { href: "/categories", label: "Todas as categorias com indicados" } : undefined}
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {edition.categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} methods={methods} />
            </li>
          ))}
        </ul>
      </Container>

      {/* Vencedores */}
      <Container as="section" className="pt-20">
        <div id="vencedores" className="scroll-mt-24" />
        <SectionHeading
          eyebrow="Quadro de vencedores"
          title="Vencedores"
          action={edition.isLatest ? { href: "/results", label: "Resultados completos" } : undefined}
        />
        <WinnersTable
          categories={edition.categories}
          methods={methods}
          caption={`Vencedores do ${edition.name} ${edition.year} por categoria e modalidade`}
        />
      </Container>

      {/* Estatísticas */}
      <Container as="section" className="pt-20">
        <SectionHeading
          eyebrow="Calculado a partir dos resultados"
          title="Em números"
          action={links.stats ? { href: links.stats, label: "Todas as estatísticas" } : undefined}
        />
        <div className="flex flex-col gap-3">
          <MethodBreakdown stats={stats} />
          <EditionLeaderboards stats={stats} />
        </div>
      </Container>
    </>
  );
}
