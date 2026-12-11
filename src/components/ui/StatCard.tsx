import type { ReactNode } from "react";

export function StatCard({
  value,
  label,
  hint,
}: {
  value: ReactNode;
  label: string;
  hint?: ReactNode;
}) {
  return (
    <div className="surface flex flex-col justify-between gap-6 p-5">
      <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-bone-400">
        {label}
      </dt>
      <dd>
        <span className="block font-display text-5xl leading-none tabular-nums text-gold-200">
          {value}
        </span>
        {hint && <span className="mt-2 block text-xs text-bone-400">{hint}</span>}
      </dd>
    </div>
  );
}
