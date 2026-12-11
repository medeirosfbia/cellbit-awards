"use client";

import { Search } from "lucide-react";
import { openSearch } from "./events";

/** Botão que abre a pesquisa (cabeçalho e página inicial). */
export function SearchTrigger({ variant = "compact" }: { variant?: "compact" | "hero" }) {
  if (variant === "hero") {
    return (
      <button
        type="button"
        onClick={openSearch}
        className="group flex w-full items-center gap-3 rounded-xl border border-bone-100/12 bg-ink-850 px-4 py-4 text-left text-bone-400 transition-colors hover:border-gold-400/50 hover:text-bone-200"
      >
        <Search aria-hidden className="size-5 text-gold-400" />
        <span className="flex-1">Pesquisar jogos, personagens e categorias…</span>
        <kbd className="hidden whitespace-nowrap rounded border border-bone-100/15 px-1.5 py-0.5 font-mono text-[0.6875rem] text-bone-400 sm:inline">
          Ctrl K
        </kbd>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Abrir pesquisa"
      className="flex items-center gap-2 rounded-full border border-bone-100/12 px-3 py-1.5 text-sm text-bone-400 transition-colors hover:border-gold-400/50 hover:text-bone-100"
    >
      <Search aria-hidden className="size-4" />
      <span className="hidden lg:inline">Pesquisar</span>
      <kbd className="hidden whitespace-nowrap rounded border border-bone-100/15 px-1 font-mono text-[0.625rem] lg:inline">
        Ctrl K
      </kbd>
    </button>
  );
}
