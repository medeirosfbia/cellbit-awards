import Link from "next/link";
import { CategoryCard } from "@/components/awards/CategoryCard";
import { EditionExtras } from "@/components/awards/EditionExtras";
import { EditionLeaderboards, MethodBreakdown } from "@/components/awards/EditionStats";
import { MethodLegend } from "@/components/awards/MethodLegend";
import { WinnerSpotlight } from "@/components/awards/WinnerSpotlight";
import { WinnersTable } from "@/components/awards/WinnersTable";
import { HeroStage } from "@/components/layout/HeroStage";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VodSection } from "@/components/vod/VodSection";
import { getFeaturedCategory } from "@/lib/awards";
import { sectionHref } from "@/lib/site";
import { computeEditionStats } from "@/lib/stats";
import type { Edition } from "@/lib/types";

/** Visão geral de uma edição (/editions/[ano]). */
export function EditionHome({ edition }: { edition: Edition }) {
  const stats = computeEditionStats(edition);
  const featured = getFeaturedCategory(edition);
  const methods = edition.votingMethods;
  const links = {
    categories: sectionHref("categories", edition.year),
    results: sectionHref("results", edition.year),
    stats: sectionHref("stats", edition.year),
  };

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
        <HeroStage />

        <Container className="pb-14 pt-16 sm:pb-20 sm:pt-24">
          <div className="max-w-2xl">
            <p className="eyebrow animate-rise">
              {edition.isLatest ? "Edição mais recente" : "Edição"} · Arquivo de resultados
            </p>
            <h1 className="mt-5 font-display text-[clamp(4rem,13vw,9rem)] font-bold uppercase leading-[0.86] tracking-tight text-bone-50">
              {edition.name}
              <span className="mt-1 block text-gold-300">{edition.year}</span>
            </h1>
            <div className="mt-8 max-w-xl animate-rise [animation-delay:60ms]">
              <p className="text-pretty text-lg text-bone-100">{edition.description}</p>
              <p className="mt-3 text-pretty text-bone-300">
                {stats.totalCategories} categorias, cada uma com seus indicados e dois
                reconhecimentos independentes: {methods.map((m) => m.name).join(" e ")}.
                {stats.methods
                  .filter((m) => m.notHeld > 0)
                  .map((m) => ` Em ${m.notHeld} delas não houve ${m.method.name}.`)
                  .join("")}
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

      {/* Vídeo da cerimônia */}
      {edition.vod && (
        <Container as="section" className="pt-20">
          <VodSection edition={edition} />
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
          action={{ href: links.categories, label: "Todas as categorias com indicados" }}
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {edition.categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} methods={methods} />
            </li>
          ))}
        </ul>
      </Container>

      {/* Prêmios extras e categorias só em texto */}
      {(edition.extraAwards.length > 0 || edition.textCategories.length > 0) && (
        <Container as="section" className="pt-20">
          <EditionExtras edition={edition} />
        </Container>
      )}

      {/* Vencedores */}
      <Container as="section" className="pt-20">
        <div id="vencedores" className="scroll-mt-24" />
        <SectionHeading
          eyebrow="Quadro de vencedores"
          title="Vencedores"
          action={{ href: links.results, label: "Resultados completos" }}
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
          action={{ href: links.stats, label: "Todas as estatísticas" }}
        />
        <div className="flex flex-col gap-3">
          <MethodBreakdown stats={stats} />
          <EditionLeaderboards stats={stats} />
        </div>
      </Container>
    </>
  );
}
