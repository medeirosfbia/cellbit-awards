import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/views/CategoryView";
import { getCategory, getEdition, getEditions } from "@/lib/awards";
import { categoryDescription } from "@/lib/seo";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getEditions().flatMap((e) =>
    e.categories.map((c) => ({ year: String(e.year), slug: c.id })),
  );
}

async function resolve(params: PageProps<"/editions/[year]/categories/[slug]">["params"]) {
  const { year, slug } = await params;
  const edition = getEdition(Number(year));
  const category = edition && getCategory(edition, slug);
  return edition && category ? { edition, category } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/editions/[year]/categories/[slug]">): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return { title: "Categoria não encontrada" };
  const { edition, category } = found;
  return {
    title: `${category.name} — ${edition.year}`,
    description: categoryDescription(edition, category),
    alternates: { canonical: category.href },
  };
}

export default async function EditionCategoryPage({
  params,
}: PageProps<"/editions/[year]/categories/[slug]">) {
  const found = await resolve(params);
  if (!found) notFound();
  return <CategoryView edition={found.edition} category={found.category} />;
}
