"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  SEARCH_TYPE_LABEL,
  searchItems,
  type SearchItem,
  type SearchItemType,
} from "@/lib/search";
import { SearchResultIcon } from "./SearchResultIcon";

const GROUPS: { type: SearchItemType; label: string }[] = [
  { type: "game", label: "Jogos" },
  { type: "character", label: "Personagens" },
  { type: "category", label: "Categorias" },
];

/** Pesquisa completa (página /search), com consulta sincronizada na URL (?q=). */
export function SearchPanel({ index }: { index: SearchItem[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(() => params.get("q") ?? "");

  // Mantém a URL compartilhável sem poluir o histórico.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
    }, 250);
    return () => clearTimeout(t);
  }, [query, pathname, router]);

  const results = useMemo(
    () => (query.trim() ? searchItems(index, query, 200) : index),
    [index, query],
  );

  return (
    <div>
      <label htmlFor="search-page-input" className="sr-only">
        Pesquisar jogos, personagens e categorias
      </label>
      <div className="flex items-center gap-3 rounded-xl border border-bone-100/12 bg-ink-850 px-4 focus-within:border-gold-400/60">
        <Search aria-hidden className="size-5 text-gold-400" />
        <input
          id="search-page-input"
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ex.: Grand Theft Auto, Lucia, Terror…"
          className="h-14 w-full bg-transparent text-base text-bone-50 placeholder:text-bone-500 focus:outline-none"
        />
      </div>

      <p className="mt-4 text-sm text-bone-400" role="status" aria-live="polite">
        {query.trim()
          ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"} para “${query.trim()}”`
          : `${index.length} itens no arquivo`}
      </p>

      <div className="mt-8 flex flex-col gap-10">
        {GROUPS.map(({ type, label }) => {
          const items = results.filter((r) => r.type === type);
          if (items.length === 0) return null;
          return (
            <section key={type} aria-labelledby={`group-${type}`}>
              <h2 id={`group-${type}`} className="eyebrow mb-3">
                {label} <span className="text-bone-500">({items.length})</span>
              </h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {items.map((item) => (
                  <li key={`${item.type}-${item.id}`}>
                    <Link
                      href={item.href}
                      className="surface surface-interactive flex items-center gap-3 px-4 py-3"
                    >
                      <SearchResultIcon type={item.type} className="size-4 shrink-0 text-gold-400" />
                      <span className="min-w-0">
                        <span className="block truncate text-bone-50">{item.title}</span>
                        <span className="block truncate text-xs text-bone-400">
                          <span className="sr-only">{SEARCH_TYPE_LABEL[item.type]} · </span>
                          {item.subtitle}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {query.trim() && results.length === 0 && (
          <p className="surface p-8 text-center text-bone-300">
            Nada encontrado. Tente outro termo ou navegue pelas{" "}
            <Link href="/categories" className="text-gold-300 underline underline-offset-4">
              categorias
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
