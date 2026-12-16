import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MethodBadge, NotHeldBadge, PendingBadge, SweepBadge } from "@/components/awards/Badges";
import { MethodLegend } from "@/components/awards/MethodLegend";
import { NomineeList } from "@/components/awards/NomineeList";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { VodMoments } from "@/components/vod/VodMoments";
import { EntityName } from "@/components/ui/EntityName";
import { getWinner, heldMethods, KIND_LABEL } from "@/lib/awards";
import { padNumber, plural } from "@/lib/format";
import { sectionHref } from "@/lib/site";
import type { Category, Edition } from "@/lib/types";

/** Página individual de categoria. */
export function CategoryView({ edition, category }: { edition: Edition; category: Category }) {
  const methods = edition.votingMethods;
  const held = heldMethods(category, methods);
  const notHeld = methods.filter((m) => !held.includes(m));
  const winners = held.map((m) => ({ method: m, nominee: getWinner(category, m.id) }));
  const isSweep =
    held.length > 1 &&
    winners.every((w) => w.nominee) &&
    new Set(winners.map((w) => w.nominee!.id)).size === 1;

  const index = edition.categories.findIndex((c) => c.id === category.id);
  const prev = edition.categories[index - 1];
  const next = edition.categories[index + 1];

  const crumbs: Crumb[] = [
    { href: "/", label: "Início" },
    { href: edition.href, label: `Edição ${edition.year}` },
    { href: sectionHref("categories", edition.year), label: "Categorias" },
    { label: category.name },
  ];

  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs items={crumbs} />

      <header className="animate-rise border-b border-bone-100/8 pb-10">
        <p className="eyebrow">
          Categoria {padNumber(category.position)} de {padNumber(edition.categories.length)} ·{" "}
          {edition.name} {edition.year}
        </p>
        <h1 className="mt-4 font-display text-6xl font-bold uppercase leading-[0.9] tracking-tight text-bone-50 sm:text-8xl">
          {category.name}
        </h1>
        <p className="mt-4 text-bone-400">
          {category.nominees.some((n) => n.textOnly)
            ? plural(category.nominees.length, "indicado", "indicados")
            : plural(
                category.nominees.length,
                category.nomineeKind === "character" ? "personagem indicado" : "jogo indicado",
                category.nomineeKind === "character" ? "personagens indicados" : "jogos indicados",
              )}
        </p>
      </header>

      {/* Vencedores */}
      <section aria-labelledby="vencedores" className="mt-10">
        <h2 id="vencedores" className="eyebrow mb-4">
          Vencedores
        </h2>
        {isSweep ? (
          <div className="surface flex flex-col gap-4 border-gold-500/30 bg-gold-900/20 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link
                href={winners[0].nominee!.href}
                className="font-display text-4xl leading-tight text-bone-50 hover:text-gold-200"
              >
                <EntityName name={winners[0].nominee!.name} />
              </Link>
              <p className="mt-1 text-sm text-bone-300">
                Venceu em {held.map((m) => m.name).join(" e ")}.
              </p>
            </div>
            <SweepBadge methods={held} size="md" />
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {winners.map(({ method, nominee }) => (
              <div key={method.id} className="surface flex flex-col gap-3 p-6">
                {nominee ? (
                  <>
                    <MethodBadge method={method} size="md" />
                    <Link
                      href={nominee.href}
                      className="font-display text-3xl leading-tight text-bone-50 hover:text-gold-200"
                    >
                      <EntityName name={nominee.name} />
                    </Link>
                  </>
                ) : (
                  <>
                    <PendingBadge method={method} size="md" />
                    <p className="text-sm text-bone-400">
                      O resultado desta modalidade ainda não foi registrado.
                    </p>
                  </>
                )}
              </div>
            ))}
            {notHeld.map((method) => (
              <div key={method.id} className="flex flex-col gap-3 rounded-xl border border-dashed border-bone-100/10 p-6">
                <NotHeldBadge method={method} size="md" />
                <p className="text-sm text-bone-400">
                  Esta modalidade não aconteceu nesta categoria. O prêmio foi decidido apenas
                  por: {held.map((m) => m.name).join(" e ")}.
                </p>
              </div>
            ))}
          </div>
        )}
        {category.note && (
          <p className="mt-4 max-w-2xl text-pretty text-sm text-bone-300">{category.note}</p>
        )}
      </section>

      <VodMoments category={category} edition={edition} />

      {/* Indicados */}
      <section aria-labelledby="indicados" className="mt-12">
        <h2 id="indicados" className="eyebrow mb-4">
          {category.nomineeKind === "character" ? KIND_LABEL.character.plural : "Indicados"}
        </h2>
        <div className="surface p-2 sm:p-3">
          <NomineeList category={category} methods={methods} />
        </div>
      </section>

      <div className="mt-12">
        <MethodLegend methods={methods} />
      </div>

      {/* Navegação entre categorias */}
      <nav aria-label="Outras categorias" className="mt-12 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={prev.href} className="surface surface-interactive group flex items-center gap-4 p-5">
            <ArrowLeft aria-hidden className="size-4 text-bone-400 transition-transform group-hover:-translate-x-0.5" />
            <span>
              <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-bone-400">
                Anterior
              </span>
              <span className="font-display text-xl text-bone-50">{prev.name}</span>
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link
            href={next.href}
            className="surface surface-interactive group flex items-center justify-end gap-4 p-5 text-right"
          >
            <span>
              <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-bone-400">
                Próxima
              </span>
              <span className="font-display text-xl text-bone-50">{next.name}</span>
            </span>
            <ArrowRight aria-hidden className="size-4 text-bone-400 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </nav>
    </Container>
  );
}
