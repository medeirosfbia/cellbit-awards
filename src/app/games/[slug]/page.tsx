import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntityView } from "@/components/views/EntityView";
import { getEntities, getEntity, getLatestEdition } from "@/lib/awards";
import { entityDescription } from "@/lib/seo";

/** Apenas as rotas geradas no build existem; o resto é 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getEntities("game").map((e) => ({ slug: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entity = getEntity("game", slug);
  if (!entity) return { title: "Página não encontrada" };
  return {
    title: entity.name,
    description: entityDescription(entity, getLatestEdition().votingMethods),
    alternates: { canonical: entity.href },
  };
}

export default async function Page({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const entity = getEntity("game", slug);
  if (!entity) notFound();
  return <EntityView entity={entity} />;
}
