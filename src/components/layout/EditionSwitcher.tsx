"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { rememberScope, switchTarget, type Scope } from "@/lib/edition-scope";

/** Seletor de edição: filtra as seções do site por ano ou mostra todas. */
export function EditionSwitcher({
  years,
  scope,
  pathname,
  className = "",
}: {
  years: number[];
  scope: Scope;
  pathname: string;
  className?: string;
}) {
  const router = useRouter();
  return (
    <label className={`relative items-center ${className}`}>
      <span className="sr-only">Edição</span>
      <select
        value={String(scope)}
        onChange={(e) => {
          const next: Scope = e.target.value === "all" ? "all" : Number(e.target.value);
          rememberScope(next);
          const target = switchTarget(pathname, next);
          if (target) router.push(target);
        }}
        className="w-full min-w-[11.5rem] cursor-pointer appearance-none rounded-full border border-gold-400/35 bg-ink-900 py-1.5 pl-3.5 pr-9 text-sm font-medium text-gold-200 transition-colors hover:border-gold-300/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
      >
        <option value="all">Todas as edições</option>
        {years.map((y) => (
          <option key={y} value={y}>
            Edição {y}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 size-4 text-gold-300" />
    </label>
  );
}
