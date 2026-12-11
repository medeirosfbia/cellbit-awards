import type { Metadata } from "next";
import { EntityGrid } from "@/components/awards/EntityGrid";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getEntities, getLatestEdition } from "@/lib/awards";

export const metadata: Metadata = {
  title: "Personagens",
  description: "Todos os personagens indicados ao Cellbit Awards, com indicações e vitórias.",
  alternates: { canonical: "/characters" },
};

export default function CharactersPage() {
  const characters = getEntities("character");
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Personagens" }]} />
      <SectionHeading
        as="h1"
        eyebrow="Índice"
        title="Personagens"
        description={`${characters.length} personagens indicados, em ordem alfabética.`}
      />
      <EntityGrid entities={characters} methods={getLatestEdition().votingMethods} />
    </Container>
  );
}
