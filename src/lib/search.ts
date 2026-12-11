/**
 * Pesquisa client-side. O índice é gerado no servidor (`search-index.ts`)
 * durante o build e enviado ao navegador; a consulta não depende de backend.
 */
import { normalize } from "./format";
import { KIND_LABEL } from "./labels";

export type SearchItemType = "game" | "character" | "category";

export interface SearchItem {
  type: SearchItemType;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  /** Texto normalizado usado na comparação. */
  haystack: string;
}

export const SEARCH_TYPE_LABEL: Record<SearchItemType, string> = {
  game: KIND_LABEL.game.singular,
  character: KIND_LABEL.character.singular,
  category: "Categoria",
};

/**
 * Pontua um item: todos os termos precisam aparecer; correspondências no
 * início do nome ou de palavras valem mais.
 */
function score(item: SearchItem, query: string, terms: string[]): number {
  const h = item.haystack;
  if (!terms.every((t) => h.includes(t))) return 0;
  let s = 1;
  if (h === query) s += 100;
  if (h.startsWith(query)) s += 50;
  for (const t of terms) {
    if (h.startsWith(t)) s += 10;
    else if (h.includes(` ${t}`)) s += 5;
  }
  return s - h.length / 1000;
}

export function searchItems(index: SearchItem[], rawQuery: string, limit = 20): SearchItem[] {
  const query = normalize(rawQuery);
  if (!query) return [];
  const terms = query.split(" ");
  return index
    .map((item) => ({ item, s: score(item, query, terms) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.item.title.localeCompare(b.item.title, "pt-BR"))
    .slice(0, limit)
    .map((r) => r.item);
}
