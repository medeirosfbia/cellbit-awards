import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPanel } from "@/components/search/SearchPanel";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buildSearchIndex } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Pesquisa",
  description: "Pesquise jogos, personagens e categorias do Cellbit Awards.",
  alternates: { canonical: "/search" },
};

export default function SearchPage() {
  const index = buildSearchIndex();
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Pesquisa" }]} />
      <SectionHeading as="h1" eyebrow="Arquivo" title="Pesquisa" />
      <Suspense fallback={<div className="h-14 animate-pulse rounded-xl bg-ink-850" />}>
        <SearchPanel index={index} />
      </Suspense>
    </Container>
  );
}
