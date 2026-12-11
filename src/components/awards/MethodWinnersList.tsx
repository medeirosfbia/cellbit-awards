import Link from "next/link";
import { EntityName } from "@/components/ui/EntityName";
import { getWinner, isHeld } from "@/lib/awards";
import { padNumber, plural } from "@/lib/format";
import type { Category, VotingMethod } from "@/lib/types";
import { methodMeta, TONE_ICON } from "./method-meta";

/** Lista de vencedores de uma modalidade, categoria a categoria. */
export function MethodWinnersList({
  method,
  categories,
  allMethods,
}: {
  method: VotingMethod;
  categories: Category[];
  allMethods: VotingMethod[];
}) {
  const meta = methodMeta(method);
  const held = categories.filter((c) => isHeld(c, method.id));
  const registered = held.filter((c) => c.winners[method.id] !== null).length;
  const notHeld = categories.length - held.length;
  return (
    <section aria-labelledby={`m-${method.id}`} className="surface p-5 sm:p-6">
      <header className="mb-5 border-b border-bone-100/8 pb-5">
        <h2 id={`m-${method.id}`} className="flex items-center gap-2.5 font-display text-3xl text-bone-50">
          <meta.icon aria-hidden className={`size-6 ${TONE_ICON[meta.tone]}`} />
          {method.name}
        </h2>
        <p className="mt-2 text-sm text-bone-400">
          {method.description} {plural(registered, "resultado registrado", "resultados registrados")} de{" "}
          {held.length}.
          {notHeld > 0 && ` ${plural(notHeld, "categoria não teve", "categorias não tiveram")} esta modalidade.`}
        </p>
      </header>
      <ol className="flex flex-col">
        {categories.map((category) => {
          const winner = getWinner(category, method.id);
          const sweep =
            winner &&
            allMethods.length > 1 &&
            allMethods.every((m) => category.winners[m.id] === winner.id);
          return (
            <li key={category.id} className="grid grid-cols-[2rem_1fr] gap-x-2 border-b border-bone-100/6 py-3 last:border-0">
              <span className="pt-0.5 font-mono text-xs tabular-nums text-gold-500">
                {padNumber(category.position)}
              </span>
              <div className="min-w-0">
                <Link href={category.href} className="text-xs uppercase tracking-wider text-bone-400 hover:text-gold-300">
                  {category.name}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                  {winner ? (
                    <Link href={winner.href} className="text-bone-50 hover:text-gold-200">
                      <EntityName name={winner.name} />
                    </Link>
                  ) : isHeld(category, method.id) ? (
                    <span className="italic text-bone-500">Resultado não registrado</span>
                  ) : (
                    <span className="text-bone-500">Não houve nesta categoria</span>
                  )}
                  {sweep && (
                    <span className="text-[0.6875rem] text-gold-300">
                      · venceu nas {allMethods.length} modalidades
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
