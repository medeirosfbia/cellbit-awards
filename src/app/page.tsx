import type { Metadata } from "next";
import { ArchiveHome } from "@/components/views/ArchiveHome";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — Arquivo de todas as edições` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <ArchiveHome />;
}
