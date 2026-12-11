import type { Metadata } from "next";
import { StatsView } from "@/components/views/SectionViews";

export const metadata: Metadata = {
  title: "Estatísticas · todas as edições",
  description: "Estatísticas de todas as edições do Cellbit Awards: indicações, vitórias por modalidade e rankings.",
  alternates: { canonical: "/stats" },
};

export default function StatsPage() {
  return <StatsView />;
}
