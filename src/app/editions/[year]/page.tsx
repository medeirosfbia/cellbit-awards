import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditionHome } from "@/components/views/EditionHome";
import { getEdition, getEditions } from "@/lib/awards";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getEditions().map((e) => ({ year: String(e.year) }));
}

export async function generateMetadata({ params }: PageProps<"/editions/[year]">): Promise<Metadata> {
  const { year } = await params;
  const edition = getEdition(Number(year));
  if (!edition) return { title: "Edição não encontrada" };
  return {
    title: `Edição ${edition.year}`,
    description: `${edition.description} Categorias, vencedores e estatísticas da edição ${edition.year}.`,
    // A edição mais recente também é a página inicial.
    alternates: { canonical: edition.isLatest ? "/" : edition.href },
  };
}

export default async function EditionPage({ params }: PageProps<"/editions/[year]">) {
  const { year } = await params;
  const edition = getEdition(Number(year));
  if (!edition) notFound();
  return <EditionHome edition={edition} />;
}
