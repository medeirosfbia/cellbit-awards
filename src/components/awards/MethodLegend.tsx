import type { VotingMethod } from "@/lib/types";
import { MethodBadge, SweepBadge } from "./Badges";

/** Legenda das identificações visuais de cada modalidade. */
export function MethodLegend({ methods }: { methods: VotingMethod[] }) {
  return (
    <div className="surface p-5">
      <p className="eyebrow mb-4">Como ler os resultados</p>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {methods.map((m) => (
          <div key={m.id} className="flex flex-col gap-2">
            <dt>
              <MethodBadge method={m} />
            </dt>
            <dd className="text-sm text-bone-300">{m.description}</dd>
          </div>
        ))}
        {methods.length > 1 && (
          <div className="flex flex-col gap-2">
            <dt>
              <SweepBadge methods={methods} />
            </dt>
            <dd className="text-sm text-bone-300">
              O mesmo indicado venceu em todas as modalidades.
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
