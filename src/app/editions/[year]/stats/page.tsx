import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StatsView } from "@/components/views/SectionViews";
import { editionFromParams, editionStaticParams } from "@/lib/edition-params";
import { sectionHref } from "@/lib/site";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;
export const generateStaticParams = editionStaticParams;

export async function generateMetadata({ params }: PageProps<"/editions/[year]/stats">): Promise<Metadata> {
  const edition = await editionFromParams(params);
  if (!edition) return { title: "Edição não encontrada" };
  return {
    title: `Estatísticas ${edition.year}`,
    description: `Estatísticas do ${edition.name} ${edition.year}: indicações, vitórias por modalidade, rankings e vitórias duplas.`,
    alternates: { canonical: sectionHref("stats", edition.year) },
  };
}

export default async function EditionStatsPage({ params }: PageProps<"/editions/[year]/stats">) {
  const edition = await editionFromParams(params);
  if (!edition) notFound();
  return <StatsView edition={edition} />;
}
