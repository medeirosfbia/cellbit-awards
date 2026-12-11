import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntityIndexView } from "@/components/views/SectionViews";
import { editionFromParams, editionStaticParams } from "@/lib/edition-params";
import { sectionHref } from "@/lib/site";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;
export const generateStaticParams = editionStaticParams;

export async function generateMetadata({ params }: PageProps<"/editions/[year]/characters">): Promise<Metadata> {
  const edition = await editionFromParams(params);
  if (!edition) return { title: "Edição não encontrada" };
  return {
    title: `Personagens ${edition.year}`,
    description: `Os personagens indicados ao ${edition.name} ${edition.year}, com indicações e vitórias.`,
    alternates: { canonical: sectionHref("characters", edition.year) },
  };
}

export default async function EditionCharactersPage({ params }: PageProps<"/editions/[year]/characters">) {
  const edition = await editionFromParams(params);
  if (!edition) notFound();
  return <EntityIndexView kind="character" edition={edition} />;
}
