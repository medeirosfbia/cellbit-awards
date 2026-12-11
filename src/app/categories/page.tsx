import type { Metadata } from "next";
import { CategoryPanel } from "@/components/awards/CategoryCard";
import { MethodLegend } from "@/components/awards/MethodLegend";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getLatestEdition } from "@/lib/awards";

const edition = getLatestEdition();

export const metadata: Metadata = {
  title: `Categorias ${edition.year}`,
  description: `As ${edition.categories.length} categorias do ${edition.name} ${edition.year}, com todos os indicados, o vencedor da votação do Chat e a escolha do Cellbit.`,
  alternates: { canonical: "/categories" },
};

export default function CategoriesPage() {
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Categorias" }]} />
      <SectionHeading
        as="h1"
        eyebrow={`${edition.name} ${edition.year}`}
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
