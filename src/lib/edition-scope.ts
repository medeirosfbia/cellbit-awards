/**
 * Escopo de navegação: todas as edições ("all") ou uma edição (ano).
 *
 * O escopo vem da URL: `/editions/2025/...` é a edição 2025, e as seções
 * gerais (`/categories`, `/results`...) e a página inicial são "todas".
 * Páginas neutras (um jogo, um personagem, a pesquisa) usam a última
 * escolha da pessoa, guardada no navegador.
 */
import { useSyncExternalStore } from "react";
import { isSectionKey, sectionHref, type SectionKey } from "./site";

export type Scope = number | "all";

export interface RouteContext {
  /** `null` em páginas neutras, que não definem uma edição. */
  scope: Scope | null;
  section?: SectionKey;
}

export function parseRoute(pathname: string): RouteContext {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return { scope: "all" };
  if (segments[0] === "editions" && /^\d{4}$/.test(segments[1] ?? "")) {
    return { scope: Number(segments[1]), section: isSectionKey(segments[2]) ? segments[2] : undefined };
  }
  if (isSectionKey(segments[0])) {
    // `/games` é a lista geral; `/games/x` é a página de um jogo (neutra).
    return { scope: segments.length === 1 ? "all" : null, section: segments[0] };
  }
  return { scope: null };
}

/** Para onde ir ao trocar de edição, mantendo a seção atual. `null` = ficar na página. */
export function switchTarget(pathname: string, next: Scope): string | null {
  if (pathname.startsWith("/search")) return null;
  const { section } = parseRoute(pathname);
  const year = next === "all" ? null : next;
  if (section) return sectionHref(section, year);
  return year ? `/editions/${year}` : "/";
}

/* Última escolha, guardada no navegador ---------------------------- */

const KEY = "cellbit-awards:edicao";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function rememberScope(scope: Scope) {
  try {
    if (localStorage.getItem(KEY) === String(scope)) return;
    localStorage.setItem(KEY, String(scope));
  } catch {
    return; // armazenamento indisponível: segue sem lembrar
  }
  for (const l of listeners) l();
}

function readRemembered(): string {
  try {
    return localStorage.getItem(KEY) ?? "all";
  } catch {
    return "all";
  }
}

/** Última edição escolhida (ou "all"), considerando só anos existentes. */
export function useRememberedScope(years: number[]): Scope {
  const raw = useSyncExternalStore(subscribe, readRemembered, () => "all");
  const year = Number(raw);
  return years.includes(year) ? year : "all";
}
