import type { Metadata } from "next";
import { CategoriesView } from "@/components/views/SectionViews";

export const metadata: Metadata = {
  title: "Categorias · todas as edições",
  description: "Todas as categorias de todas as edições do Cellbit Awards.",
  alternates: { canonical: "/categories" },
};

export default function CategoriesPage() {
  return <CategoriesView />;
}
