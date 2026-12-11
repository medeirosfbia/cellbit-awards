import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/views/SectionViews";
import { editionFromParams, editionStaticParams } from "@/lib/edition-params";
import { sectionHref } from "@/lib/site";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;
export const generateStaticParams = editionStaticParams;

export async function generateMetadata({ params }: PageProps<"/editions/[year]/results">): Promise<Metadata> {
  const edition = await editionFromParams(params);
  if (!edition) return { title: "Edição não encontrada" };
  return {
    title: `Resultados ${edition.year}`,
    description: `Todos os vencedores do ${edition.name} ${edition.year}: votação do Chat, escolhas do Cellbit e estatísticas da edição.`,
    alternates: { canonical: sectionHref("results", edition.year) },
  };
}

export default async function EditionResultsPage({ params }: PageProps<"/editions/[year]/results">) {
  const edition = await editionFromParams(params);
  if (!edition) notFound();
  return <ResultsView edition={edition} />;
}
