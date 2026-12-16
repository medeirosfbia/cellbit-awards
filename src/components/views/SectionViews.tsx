/**
 * Páginas das seções do arquivo. Cada view atende às duas versões da seção:
 * sem `edition`, mostra todas as edições; com `edition`, só aquela edição.
 */
import Link from "next/link";
import { CategoryCard, CategoryPanel } from "@/components/awards/CategoryCard";
import {
  EditionLeaderboards,
  MethodBreakdown,
  StatsSummary,
  SweepsAndSplits,
} from "@/components/awards/EditionStats";
import { EntityGrid } from "@/components/awards/EntityGrid";
import { MethodLegend } from "@/components/awards/MethodLegend";
import { MethodWinnersList } from "@/components/awards/MethodWinnersList";
import { NomineeTallyTable } from "@/components/awards/NomineeTallyTable";
import { WinnersTable } from "@/components/awards/WinnersTable";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EntityName } from "@/components/ui/EntityName";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getEditions,
  getEntities,
  getEntitiesForEdition,
  getFeaturedCategory,
  getWinner,
  isHeld,
  KIND_LABEL,
} from "@/lib/awards";
import { plural } from "@/lib/format";
import { getGameInfo } from "@/lib/game-info";
import { sectionHref } from "@/lib/site";
import { allVotingMethods, computeAllTimeStats, computeEditionStats } from "@/lib/stats";
import type { Edition, EntityKind } from "@/lib/types";

function crumbs(label: string, edition?: Edition): Crumb[] {
  return edition
    ? [{ href: "/", label: "Início" }, { href: edition.href, label: `Edição ${edition.year}` }, { label }]
    : [{ href: "/", label: "Início" }, { label }];
}

function scopeEyebrow(edition?: Edition) {
  return edition ? `${edition.name} ${edition.year}` : "Todas as edições";
}

/* ------------------------------------------------------------------ */
/* Categorias                                                          */
/* ------------------------------------------------------------------ */

export function CategoriesView({ edition }: { edition?: Edition }) {
  if (edition) {
    return (
      <Container className="pt-10 sm:pt-14">
        <Breadcrumbs items={crumbs("Categorias", edition)} />
        <SectionHeading
          as="h1"
          eyebrow={scopeEyebrow(edition)}
          title="Categorias"
          description={`${edition.categories.length} categorias e seus indicados. Os vencedores aparecem identificados por modalidade.`}
        />
        <MethodLegend methods={edition.votingMethods} />
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {edition.categories.map((category) => (
            <CategoryPanel key={category.id} category={category} methods={edition.votingMethods} />
          ))}
        </div>
      </Container>
    );
  }

  const editions = getEditions();
  const total = editions.reduce((s, e) => s + e.categories.length, 0);
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={crumbs("Categorias")} />
      <SectionHeading
        as="h1"
        eyebrow={scopeEyebrow()}
        title="Categorias"
        description={`${plural(total, "categoria", "categorias")} em ${plural(editions.length, "edição", "edições")}. Escolha uma edição para ver todos os indicados.`}
      />
      <MethodLegend methods={allVotingMethods()} />
      {editions.map((e) => (
        <section key={e.year} className="pt-14" aria-labelledby={`edicao-${e.year}`}>
          <SectionHeading
            id={`edicao-${e.year}`}
            eyebrow={plural(e.categories.length, "categoria", "categorias")}
            title={`Edição ${e.year}`}
            action={{ href: sectionHref("categories", e.year), label: `Categorias de ${e.year} com indicados` }}
          />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {e.categories.map((category) => (
              <li key={category.id}>
                <CategoryCard category={category} methods={e.votingMethods} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Container>
  );
}

/* ------------------------------------------------------------------ */
/* Resultados                                                          */
/* ------------------------------------------------------------------ */

export function ResultsView({ edition }: { edition?: Edition }) {
  if (edition) {
    const stats = computeEditionStats(edition);
    const methods = edition.votingMethods;
    return (
      <Container className="pt-10 sm:pt-14">
        <Breadcrumbs items={crumbs("Resultados", edition)} />
        <SectionHeading
          as="h1"
          eyebrow={scopeEyebrow(edition)}
          title="Resultados"
          description="Os vencedores de cada categoria, separados por modalidade de votação."
        />
        <div className="grid gap-3 lg:grid-cols-2">
          {methods.map((m) => (
            <MethodWinnersList key={m.id} method={m} categories={edition.categories} allMethods={methods} />
          ))}
        </div>
        <section className="mt-20" aria-labelledby="estatisticas">
          <SectionHeading
            id="estatisticas"
            eyebrow="Calculado a partir dos resultados"
            title="Estatísticas da edição"
            action={{ href: sectionHref("stats", edition.year), label: "Ver todas as estatísticas" }}
          />
          <div className="flex flex-col gap-3">
            <StatsSummary stats={stats} />
            <MethodBreakdown stats={stats} />
            <SweepsAndSplits stats={stats} methods={methods} />
            <EditionLeaderboards stats={stats} />
          </div>
        </section>
      </Container>
    );
  }

  const editions = getEditions();
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={crumbs("Resultados")} />
      <SectionHeading
        as="h1"
        eyebrow={scopeEyebrow()}
        title="Resultados"
        description="Os vencedores de todas as edições, por categoria e modalidade de votação."
      />
      {editions.map((e) => (
        <section key={e.year} className="pt-10" aria-labelledby={`edicao-${e.year}`}>
          <SectionHeading
            id={`edicao-${e.year}`}
            eyebrow={plural(e.categories.length, "categoria", "categorias")}
            title={`Edição ${e.year}`}
            action={{ href: sectionHref("results", e.year), label: `Resultados completos de ${e.year}` }}
          />
          <WinnersTable
            categories={e.categories}
            methods={e.votingMethods}
            caption={`Vencedores do ${e.name} ${e.year} por categoria e modalidade`}
          />
        </section>
      ))}
    </Container>
  );
}

/* ------------------------------------------------------------------ */
/* Estatísticas                                                        */
/* ------------------------------------------------------------------ */

export function StatsView({ edition }: { edition?: Edition }) {
  const stats = edition ? computeEditionStats(edition) : computeAllTimeStats();
  const methods = edition ? edition.votingMethods : allVotingMethods();
  const editions = getEditions();

  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={crumbs("Estatísticas", edition)} />
      <SectionHeading
        as="h1"
        eyebrow={scopeEyebrow(edition)}
        title="Estatísticas"
        description={
          edition
            ? "Todos os números desta página são calculados automaticamente a partir dos dados da edição."
            : `Números somados das ${editions.length} edições, calculados automaticamente a partir dos dados.`
        }
      />

      <div className="flex flex-col gap-3">
        <StatsSummary stats={stats} />
        {!edition && <EditionsTable editions={editions} />}
        <MethodBreakdown stats={stats} />
        <EditionLeaderboards stats={stats} />
        <SweepsAndSplits stats={stats} methods={methods} showYear={!edition} />
      </div>

      <section className="mt-20" aria-labelledby="todos">
        <SectionHeading
          id="todos"
          eyebrow={`${stats.uniqueNominees} indicados únicos`}
          title="Todos os indicados"
          description="Ordenados por número de indicações e, em seguida, de vitórias."
        />
        <NomineeTallyTable items={stats.mostNominated} methods={methods} />
      </section>
    </Container>
  );
}

/** Resumo de cada edição, com os vencedores da categoria em destaque. */
function EditionsTable({ editions }: { editions: Edition[] }) {
  const methods = allVotingMethods();
  return (
    <div className="surface overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">Resumo de cada edição</caption>
        <thead className="border-b border-bone-100/8 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-bone-400">
          <tr>
            <th scope="col" className="px-5 py-3 font-normal">Edição</th>
            <th scope="col" className="px-5 py-3 text-right font-normal">Categorias</th>
            <th scope="col" className="px-5 py-3 text-right font-normal">Indicações</th>
            {methods.map((m) => (
              <th key={m.id} scope="col" className="px-5 py-3 font-normal">
                Destaque · {m.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {editions.map((e) => {
            const featured = getFeaturedCategory(e);
            return (
              <tr key={e.year} className="border-b border-bone-100/6 last:border-0 hover:bg-ink-800">
                <th scope="row" className="px-5 py-3 font-normal">
                  <Link href={e.href} className="font-display text-2xl font-bold text-gold-300 hover:text-gold-200">
                    {e.year}
                  </Link>
                </th>
                <td className="px-5 py-3 text-right tabular-nums text-bone-100">{e.categories.length}</td>
                <td className="px-5 py-3 text-right tabular-nums text-bone-100">
                  {e.categories.reduce((s, c) => s + c.nominees.length, 0)}
                </td>
                {methods.map((m) => {
                  const w = featured ? getWinner(featured, m.id) : null;
                  return (
                    <td key={m.id} className="px-5 py-3 text-bone-200">
                      {w ? (
                        <Link href={w.href} className="hover:text-gold-200">
                          <EntityName name={w.name} />
                        </Link>
                      ) : featured && !isHeld(featured, m.id) ? (
                        <span className="text-bone-500">sem votação</span>
                      ) : (
                        <span className="text-bone-500">não registrado</span>
                      )}
                      {featured && <span className="block text-xs text-bone-500">{featured.name}</span>}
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

/* ------------------------------------------------------------------ */
/* Jogos e personagens                                                 */
/* ------------------------------------------------------------------ */

export function EntityIndexView({ kind, edition }: { kind: EntityKind; edition?: Edition }) {
  const entities = edition ? getEntitiesForEdition(edition, kind) : getEntities(kind);
  const title = KIND_LABEL[kind].plural;
  const label = title.toLowerCase();
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={crumbs(title, edition)} />
      <SectionHeading
        as="h1"
        eyebrow={scopeEyebrow(edition)}
        title={title}
        description={`${entities.length} ${label} ${edition ? `indicados em ${edition.year}` : "indicados em todas as edições"}, em ordem alfabética.`}
      />
      <EntityGrid
        entities={entities}
        methods={edition ? edition.votingMethods : allVotingMethods()}
        year={edition?.year}
        genresOf={kind === "game" ? (id) => getGameInfo(id)?.genres ?? [] : undefined}
      />
    </Container>
  );
}
