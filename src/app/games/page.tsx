import type { Metadata } from "next";
import { EntityGrid } from "@/components/awards/EntityGrid";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getEntities, getLatestEdition } from "@/lib/awards";

export const metadata: Metadata = {
  title: "Jogos",
  description: "Todos os jogos indicados ao Cellbit Awards, com indicações e vitórias.",
  alternates: { canonical: "/games" },
};

export default function GamesPage() {
  const games = getEntities("game");
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Jogos" }]} />
      <SectionHeading
        as="h1"
        eyebrow="Índice"
        title="Jogos"
        description={`${games.length} jogos indicados, em ordem alfabética.`}
      />
      <EntityGrid entities={games} methods={getLatestEdition().votingMethods} />
    </Container>
  );
}
