import Link from "next/link";
import { EntityName } from "@/components/ui/EntityName";
import type { RankedEntity } from "@/lib/stats";

/** Ranking com barra proporcional. Empates compartilham a mesma posição. */
export function Leaderboard({
  title,
  items,
  value,
  unit,
  limit = 5,
}: {
  title: string;
  items: RankedEntity[];
  value: (item: RankedEntity) => number;
  unit: [singular: string, plural: string];
  limit?: number;
}) {
  const shown = items.slice(0, limit);
  const max = Math.max(1, ...shown.map(value));
  return (
    <section className="surface p-5 sm:p-6" aria-label={title}>
      <h3 className="eyebrow mb-5">{title}</h3>
      {shown.length === 0 ? (
        <p className="text-sm text-bone-400">Sem resultados registrados.</p>
      ) : (
        <ol className="flex flex-col gap-4">
          {shown.map((item) => {
            const v = value(item);
            return (
              <li key={`${item.entity.kind}-${item.entity.id}`} className="grid grid-cols-[2rem_1fr] gap-x-3">
                <span className="font-mono text-sm tabular-nums text-gold-500">
                  {String(item.rank).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <Link href={item.entity.href} className="min-w-0 truncate text-bone-100 transition-colors hover:text-gold-200">
                      <EntityName name={item.entity.name} />
                    </Link>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-bone-300">
                      {v} {v === 1 ? unit[0] : unit[1]}
                    </span>
                  </div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-700" aria-hidden>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-300"
                      style={{ width: `${(v / max) * 100}%` }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
