import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/views/CategoryView";
import { getCategory, getLatestEdition } from "@/lib/awards";
import { categoryDescription } from "@/lib/seo";

const edition = getLatestEdition();

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return edition.categories.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(edition, slug);
  if (!category) return { title: "Categoria não encontrada" };
  return {
    title: `${category.name} — ${edition.year}`,
    description: categoryDescription(edition, category),
    alternates: { canonical: category.href },
  };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const category = getCategory(edition, slug);
  if (!category) notFound();
  return <CategoryView edition={edition} category={category} />;
}
