import type { Metadata } from "next";
import {
  EditionLeaderboards,
  MethodBreakdown,
  StatsSummary,
  SweepsAndSplits,
} from "@/components/awards/EditionStats";
import { MethodWinnersList } from "@/components/awards/MethodWinnersList";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getLatestEdition } from "@/lib/awards";
import { computeEditionStats } from "@/lib/stats";

const edition = getLatestEdition();

export const metadata: Metadata = {
  title: `Resultados ${edition.year}`,
  description: `Todos os vencedores do ${edition.name} ${edition.year}: votação do Chat, escolhas do Cellbit e estatísticas da edição.`,
  alternates: { canonical: "/results" },
};

export default function ResultsPage() {
  const stats = computeEditionStats(edition);
  const methods = edition.votingMethods;
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Resultados" }]} />
      <SectionHeading
        as="h1"
        eyebrow={`${edition.name} ${edition.year}`}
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
          action={{ href: "/stats", label: "Ver todas as estatísticas" }}
        />
        <div className="flex flex-col gap-3">
          <StatsSummary stats={stats} />
          <MethodBreakdown stats={stats} />
          <SweepsAndSplits stats={stats} edition={edition} />
          <EditionLeaderboards stats={stats} />
        </div>
      </section>
    </Container>
  );
}
