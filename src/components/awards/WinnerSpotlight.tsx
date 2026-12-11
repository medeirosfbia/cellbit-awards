import Link from "next/link";
import { Cover } from "@/components/ui/Cover";
import { EntityName } from "@/components/ui/EntityName";
import { getWinner, heldMethods } from "@/lib/awards";
import type { Category, Nominee, VotingMethod } from "@/lib/types";
import { MethodBadge, PendingBadge, SweepBadge } from "./Badges";

/** Destaque do vencedor de uma categoria (usado para o Jogo do Ano). */
export function WinnerSpotlight({
  category,
  methods: editionMethods,
}: {
  category: Category;
  methods: VotingMethod[];
}) {
  const methods = heldMethods(category, editionMethods);
  const winners = methods.map((m) => ({ method: m, nominee: getWinner(category, m.id) }));
  const registered = winners.filter((w): w is { method: VotingMethod; nominee: Nominee } =>
    Boolean(w.nominee),
  );
  const isSweep =
    methods.length > 1 &&
    registered.length === methods.length &&
    new Set(registered.map((w) => w.nominee.id)).size === 1;

  if (isSweep) {
    const nominee = registered[0].nominee;
    return (
      <div className="surface relative overflow-hidden p-6 sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 size-[32rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold-500)_14%,transparent),transparent_65%)]"
        />
        <div className="relative grid items-center gap-8 md:grid-cols-[minmax(0,280px)_1fr]">
          <Cover
            name={nominee.name}
            image={nominee.image}
            kind={nominee.kind}
            size="lg"
            className="aspect-[2/3] w-full max-w-[280px]"
            priority
          />
          <div>
            <p className="eyebrow mb-4">{category.name}</p>
            <h3 className="font-display text-5xl font-bold uppercase leading-[0.9] text-bone-50 sm:text-7xl">
              <Link href={nominee.href} className="transition-colors hover:text-gold-200">
                <EntityName name={nominee.name} />
              </Link>
            </h3>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <SweepBadge methods={methods} size="md" />
            </div>
            <p className="mt-4 max-w-md text-bone-300">
              Vencedor em {methods.map((m) => m.name).join(" e ")}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={nominee.href}
                className="rounded-full bg-gold-300 px-5 py-2.5 text-sm font-medium text-ink-950 transition-colors hover:bg-gold-200"
              >
                Ver página do {nominee.kind === "character" ? "personagem" : "jogo"}
              </Link>
              <Link
                href={category.href}
                className="rounded-full border border-bone-100/15 px-5 py-2.5 text-sm text-bone-100 transition-colors hover:border-gold-400/50 hover:text-gold-200"
              >
                Ver indicados
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="surface p-6 sm:p-8">
      <p className="eyebrow mb-6">{category.name}</p>
      <div className="grid gap-6 md:grid-cols-2">
        {winners.map(({ method, nominee }) => (
          <div key={method.id} className="flex items-center gap-5">
            {nominee ? (
              <>
                <Cover
                  name={nominee.name}
                  image={nominee.image}
                  kind={nominee.kind}
                  size="md"
                  className="aspect-[2/3] w-24 shrink-0"
                />
                <div>
                  <MethodBadge method={method} />
                  <h3 className="mt-3 font-display text-3xl leading-tight text-bone-50">
                    <Link href={nominee.href} className="hover:text-gold-200">
                      <EntityName name={nominee.name} />
                    </Link>
                  </h3>
                </div>
              </>
            ) : (
              <PendingBadge method={method} size="md" />
            )}
          </div>
        ))}
      </div>
      <Link
        href={category.href}
        className="mt-8 inline-block text-sm text-gold-300 hover:text-gold-100"
      >
        Ver todos os indicados →
      </Link>
    </div>
  );
}
