/** Evento global para abrir a caixa de pesquisa a partir de qualquer componente. */
export const OPEN_SEARCH_EVENT = "cellbit:open-search";

export function openSearch() {
  window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
}
