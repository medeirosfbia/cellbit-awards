import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoriesView } from "@/components/views/SectionViews";
import { editionFromParams, editionStaticParams } from "@/lib/edition-params";
import { sectionHref } from "@/lib/site";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;
export const generateStaticParams = editionStaticParams;

export async function generateMetadata({ params }: PageProps<"/editions/[year]/categories">): Promise<Metadata> {
  const edition = await editionFromParams(params);
  if (!edition) return { title: "Edição não encontrada" };
  return {
    title: `Categorias ${edition.year}`,
    description: `As ${edition.categories.length} categorias do ${edition.name} ${edition.year}, com todos os indicados, o vencedor da votação do Chat e a escolha do Cellbit.`,
    alternates: { canonical: sectionHref("categories", edition.year) },
  };
}

export default async function EditionCategoriesPage({ params }: PageProps<"/editions/[year]/categories">) {
  const edition = await editionFromParams(params);
  if (!edition) notFound();
  return <CategoriesView edition={edition} />;
}
