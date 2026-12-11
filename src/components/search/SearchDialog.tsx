"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { CornerDownLeft, Search, X } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { SEARCH_TYPE_LABEL, searchItems, type SearchItem } from "@/lib/search";
import { OPEN_SEARCH_EVENT } from "./events";
import { SearchResultIcon } from "./SearchResultIcon";

/**
 * Caixa de pesquisa global (Ctrl/⌘ + K ou "/").
 * Usa <dialog> nativo para foco, Esc e acessibilidade.
 */
export function SearchDialog({ index }: { index: SearchItem[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  const results = useMemo(() => searchItems(index, query, 12), [index, query]);

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    inputRef.current?.select();
  }, []);

  const close = useCallback(() => dialogRef.current?.close(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, open);
    };
  }, [open]);

  const go = (item: SearchItem) => {
    close();
    router.push(item.href);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = results[active];
      if (item) go(item);
      else if (query.trim()) {
        close();
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Pesquisar no arquivo"
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      className="m-0 mx-auto mt-[10vh] w-[calc(100%-2rem)] max-w-xl rounded-xl border border-bone-100/12 bg-ink-850 p-0 text-bone-100 shadow-2xl shadow-black/60 backdrop:bg-black/70 backdrop:backdrop-blur-sm open:animate-fade"
    >
      <div className="flex items-center gap-3 border-b border-bone-100/8 px-4">
        <Search aria-hidden className="size-5 shrink-0 text-gold-400" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
          aria-label="Pesquisar jogos, personagens e categorias"
          placeholder="Pesquisar jogos, personagens e categorias…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onInputKey}
          className="h-14 w-full bg-transparent text-base text-bone-50 placeholder:text-bone-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="button"
          onClick={close}
          aria-label="Fechar pesquisa"
          className="grid size-8 shrink-0 place-items-center rounded-md text-bone-400 hover:bg-ink-700 hover:text-bone-100"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2">
        {query.trim() === "" ? (
          <p className="px-3 py-6 text-center text-sm text-bone-400">
            Digite o nome de um jogo, personagem ou categoria.
          </p>
        ) : results.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-bone-400" role="status">
            Nenhum resultado para “{query}”.
          </p>
        ) : (
          <ul id={listId} role="listbox" aria-label="Resultados">
            {results.map((item, i) => (
              <li
                key={`${item.type}-${item.id}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
              >
                <Link
                  href={item.href}
                  onClick={close}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${
                    i === active ? "bg-ink-700" : ""
                  }`}
                  tabIndex={-1}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-md border border-bone-100/10 text-gold-400">
                    <SearchResultIcon type={item.type} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-bone-50">{item.title}</span>
                    <span className="block truncate text-xs text-bone-400">
                      {SEARCH_TYPE_LABEL[item.type]} · {item.subtitle}
                    </span>
                  </span>
                  {i === active && <CornerDownLeft aria-hidden className="size-4 text-bone-500" />}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-bone-100/8 px-4 py-2.5 text-[0.6875rem] text-bone-500">
        <span>↑ ↓ navegar · Enter abrir · Esc fechar</span>
        <Link href="/search" onClick={close} className="text-gold-400 hover:text-gold-200">
          Pesquisa completa
        </Link>
      </div>
    </dialog>
  );
}
