import type { Metadata } from "next";
import { EditionHome } from "@/components/views/EditionHome";
import { getLatestEdition } from "@/lib/awards";

const edition = getLatestEdition();

export const metadata: Metadata = {
  title: { absolute: `${edition.name} ${edition.year} — Arquivo da premiação` },
  description: `${edition.description} Categorias, indicados, vencedores e estatísticas da edição ${edition.year}.`,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <EditionHome edition={edition} />;
}
