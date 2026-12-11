import type { Metadata } from "next";
import { EntityIndexView } from "@/components/views/SectionViews";

export const metadata: Metadata = {
  title: "Personagens · todas as edições",
  description: "Todos os personagens indicados ao Cellbit Awards, com indicações e vitórias em todas as edições.",
  alternates: { canonical: "/characters" },
};

export default function CharactersPage() {
  return <EntityIndexView kind="character" />;
}
