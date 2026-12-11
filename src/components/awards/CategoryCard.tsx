import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getWinner, isHeld } from "@/lib/awards";
import { padNumber } from "@/lib/format";
import type { Category, VotingMethod } from "@/lib/types";
import { PendingBadge } from "./Badges";
import { methodMeta, TONE_ICON } from "./method-meta";
import { NomineeList } from "./NomineeList";

/** Cartão resumido: nome da categoria e vencedores de cada modalidade. */
export function CategoryCard({
  category,
  methods,
}: {
  category: Category;
  methods: VotingMethod[];
}) {
  return (
    <Link
      href={category.href}
      className="surface surface-interactive group flex h-full flex-col gap-5 p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-xs tabular-nums text-gold-500">
          {padNumber(category.position)}
        </span>
        <ArrowUpRight
          aria-hidden
          className="size-4 text-bone-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-300"
        />
      </div>
      <h3 className="font-display text-2xl leading-tight text-bone-50">{category.name}</h3>
      <dl className="mt-auto flex flex-col gap-2 border-t border-bone-100/8 pt-4 text-sm">
        {methods.map((m) => {
          const held = isHeld(category, m.id);
          const winner = getWinner(category, m.id);
          const meta = methodMeta(m);
          return (
            <div key={m.id} className="flex items-baseline gap-2">
              <dt className="flex shrink-0 items-center gap-1.5 text-bone-400">
                <meta.icon
                  aria-hidden
                  className={`size-3.5 ${TONE_ICON[meta.tone]}`}
                />
                <span className="sr-only">{m.name}:</span>
                <span aria-hidden>{meta.short}</span>
              </dt>
              <dd className={winner ? "truncate text-bone-100" : "italic text-bone-500"}>
                {winner ? winner.name : held ? "não registrado" : "sem votação"}
              </dd>
            </div>
          );
        })}
      </dl>
    </Link>
  );
}

/** Cartão completo: os cinco indicados com as identificações de vitória. */
export function CategoryPanel({
  category,
  methods,
  headingLevel = "h2",
}: {
  category: Category;
  methods: VotingMethod[];
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const pending = methods.filter((m) => category.winners[m.id] === null);
  return (
    <article className="surface flex flex-col p-5 sm:p-6" aria-labelledby={`cat-${category.id}`}>
      <header className="mb-4 flex items-start justify-between gap-4">
        <div>
          <span className="font-mono text-xs tabular-nums text-gold-500">
            Categoria {padNumber(category.position)}
          </span>
          <Heading
            id={`cat-${category.id}`}
            className="mt-1 font-display text-3xl leading-tight text-bone-50"
          >
            <Link href={category.href} className="transition-colors hover:text-gold-200">
              {category.name}
            </Link>
          </Heading>
        </div>
        <Link
          href={category.href}
          aria-label={`Ver categoria ${category.name}`}
          className="mt-1 grid size-9 shrink-0 place-items-center rounded-full border border-bone-100/10 text-bone-400 transition-colors hover:border-gold-400/50 hover:text-gold-300"
        >
          <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </header>
      <NomineeList category={category} methods={methods} size="sm" />
      {pending.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-bone-100/8 pt-4">
          {pending.map((m) => (
            <PendingBadge key={m.id} method={m} />
          ))}
        </div>
      )}
    </article>
  );
}
