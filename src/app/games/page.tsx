import type { Metadata } from "next";
import { EntityIndexView } from "@/components/views/SectionViews";

export const metadata: Metadata = {
  title: "Jogos · todas as edições",
  description: "Todos os jogos indicados ao Cellbit Awards, com indicações e vitórias em todas as edições.",
  alternates: { canonical: "/games" },
};

export default function GamesPage() {
  return <EntityIndexView kind="game" />;
}
