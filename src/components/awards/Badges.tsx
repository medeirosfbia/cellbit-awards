import { CircleDashed, Minus } from "lucide-react";
import type { MethodOutcome, VotingMethod } from "@/lib/types";
import { methodMeta, type MethodTone } from "./method-meta";

type Size = "sm" | "md";

const SIZE: Record<Size, string> = {
  sm: "gap-1.5 px-2 py-0.5 text-[0.6875rem]",
  md: "gap-2 px-2.5 py-1 text-xs",
};

const TONE: Record<MethodTone, string> = {
  silver: "border-silver-300/45 bg-silver-300/10 text-silver-200",
  gold: "border-gold-400/60 bg-gold-900/70 text-gold-200",
};

const base = "inline-flex items-center whitespace-nowrap rounded-full border font-medium";

/** Vitória em uma modalidade (contorno prata = Chat, contorno dourado = Cellbit). */
export function MethodBadge({ method, size = "sm" }: { method: VotingMethod; size?: Size }) {
  const meta = methodMeta(method);
  const Icon = meta.icon;
  return (
    <span className={`${base} ${SIZE[size]} ${TONE[meta.tone]}`}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      <span className="sr-only">Vencedor: </span>
      {method.name}
    </span>
  );
}

/** Vitória em todas as modalidades: dourado sólido com os ícones de cada uma. */
export function SweepBadge({ methods, size = "sm" }: { methods: VotingMethod[]; size?: Size }) {
  const metas = methods.map(methodMeta);
  return (
    <span
      className={`${base} ${SIZE[size]} border-gold-200 bg-gold-300 text-ink-950 shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-gold-400)_18%,transparent)]`}
    >
      <span aria-hidden className="flex items-center -space-x-0.5">
        {metas.map((m) => (
          <m.icon key={m.short} className="size-3.5 shrink-0" />
        ))}
      </span>
      <span className="sr-only">Vencedor em: </span>
      {metas.map((m) => m.short).join(" + ")}
    </span>
  );
}

export function PendingBadge({ method, size = "sm" }: { method: VotingMethod; size?: Size }) {
  return (
    <span className={`${base} ${SIZE[size]} border-dashed border-bone-500/60 text-bone-400`}>
      <CircleDashed aria-hidden className="size-3.5 shrink-0" />
      {method.name}: não registrado
    </span>
  );
}

/** A modalidade não aconteceu na categoria (ex.: sem votação do chat). */
export function NotHeldBadge({ method, size = "sm" }: { method: VotingMethod; size?: Size }) {
  return (
    <span className={`${base} ${SIZE[size]} border-bone-500/30 text-bone-500`}>
      <Minus aria-hidden className="size-3.5 shrink-0" />
      {method.name}: não houve
    </span>
  );
}

/** Insígnias de resultado de um indicado. Não renderiza nada se não venceu. */
export function OutcomeBadges({
  outcomes,
  methods,
  size = "sm",
}: {
  outcomes: Record<string, MethodOutcome>;
  methods: VotingMethod[];
  size?: Size;
}) {
  const won = methods.filter((m) => outcomes[m.id] === "won");
  if (won.length === 0) return null;
  if (methods.length > 1 && won.length === methods.length) {
    return <SweepBadge methods={methods} size={size} />;
  }
  return (
    <span className="flex flex-wrap gap-1.5">
      {won.map((m) => (
        <MethodBadge key={m.id} method={m} size={size} />
      ))}
    </span>
  );
}
