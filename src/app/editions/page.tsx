import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { EntityName } from "@/components/ui/EntityName";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getEditions, getFeaturedCategory, getWinner } from "@/lib/awards";
import { plural } from "@/lib/format";
import { computeEditionStats } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Edições",
  description: "Arquivo de todas as edições do Cellbit Awards.",
  alternates: { canonical: "/editions" },
};

export default function EditionsPage() {
  const editions = getEditions();
  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={[{ href: "/", label: "Início" }, { label: "Edições" }]} />
      <SectionHeading
        as="h1"
        eyebrow="Arquivo"
        title="Edições"
        description={`${plural(editions.length, "edição registrada", "edições registradas")} no arquivo.`}
      />
      <ul className="flex flex-col gap-3">
        {editions.map((edition) => {
          const stats = computeEditionStats(edition);
          const featured = getFeaturedCategory(edition);
          return (
            <li key={edition.year}>
              <Link
                href={edition.href}
                className="surface surface-interactive group grid gap-6 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8"
              >
                <span className="font-display text-7xl leading-none text-gold-300">{edition.year}</span>
                <div>
                  <p className="font-display text-2xl text-bone-50">{edition.name}</p>
                  <p className="mt-1 text-sm text-bone-400">
                    {plural(stats.totalCategories, "categoria", "categorias")} ·{" "}
                    {plural(stats.totalNominations, "indicação", "indicações")} ·{" "}
                    {plural(stats.uniqueGames, "jogo", "jogos")}
                  </p>
                  {featured && (
                    <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      {edition.votingMethods.map((m) => {
                        const w = getWinner(featured, m.id);
                        return (
                          <div key={m.id} className="flex gap-1.5">
                            <dt className="text-bone-400">
                              {featured.name} ({m.name}):
                            </dt>
                            <dd className="text-bone-100">
                              {w ? <EntityName name={w.name} /> : "não registrado"}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  )}
                </div>
                <ArrowUpRight aria-hidden className="size-5 text-bone-500 transition-colors group-hover:text-gold-300" />
              </Link>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
