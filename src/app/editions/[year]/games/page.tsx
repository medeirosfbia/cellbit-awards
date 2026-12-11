import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntityIndexView } from "@/components/views/SectionViews";
import { editionFromParams, editionStaticParams } from "@/lib/edition-params";
import { sectionHref } from "@/lib/site";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;
export const generateStaticParams = editionStaticParams;

export async function generateMetadata({ params }: PageProps<"/editions/[year]/games">): Promise<Metadata> {
  const edition = await editionFromParams(params);
  if (!edition) return { title: "Edição não encontrada" };
  return {
    title: `Jogos ${edition.year}`,
    description: `Os jogos indicados ao ${edition.name} ${edition.year}, com indicações e vitórias.`,
    alternates: { canonical: sectionHref("games", edition.year) },
  };
}

export default async function EditionGamesPage({ params }: PageProps<"/editions/[year]/games">) {
  const edition = await editionFromParams(params);
  if (!edition) notFound();
  return <EntityIndexView kind="game" edition={edition} />;
}
