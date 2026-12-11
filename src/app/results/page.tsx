import type { Metadata } from "next";
import { ResultsView } from "@/components/views/SectionViews";

export const metadata: Metadata = {
  title: "Resultados · todas as edições",
  description: "Os vencedores de todas as edições do Cellbit Awards: votação do Chat e escolhas do Cellbit.",
  alternates: { canonical: "/results" },
};

export default function ResultsPage() {
  return <ResultsView />;
}
