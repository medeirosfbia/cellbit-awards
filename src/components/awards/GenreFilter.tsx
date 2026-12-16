"use client";

import { useEffect, useState, type ReactNode } from "react";
import { GENRES, type GenreId } from "@/lib/game-info";

const PARAM = "genero";

/** Botões de gênero sobre a grade de jogos. O gênero escolhido fica na URL (?genero=). */
export function GenreFilter({ items }: { items: { id: string; genres: string[]; card: ReactNode }[] }) {
  const [genre, setGenre] = useState<GenreId | null>(null);

  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get(PARAM);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê a URL só no navegador
    if (g && g in GENRES) setGenre(g as GenreId);
  }, []);

  function choose(next: GenreId | null) {
    setGenre(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set(PARAM, next);
    else url.searchParams.delete(PARAM);
    window.history.replaceState(null, "", url);
  }

  const counts = new Map<string, number>();
  for (const it of items) for (const g of it.genres) counts.set(g, (counts.get(g) ?? 0) + 1);
  const available = (Object.keys(GENRES) as GenreId[]).filter((g) => counts.get(g));
  const shown = genre ? items.filter((it) => it.genres.includes(genre)) : items;

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition-colors ${
      active
        ? "border-gold-400 bg-gold-900 text-gold-100"
        : "border-bone-100/15 text-bone-300 hover:border-gold-400/60 hover:text-gold-200"
    }`;

  return (
    <>
      {available.length > 0 && (
        <div role="group" aria-label="Filtrar por gênero" className="mb-6 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!genre} onClick={() => choose(null)} className={chip(!genre)}>
            Todos <span className="text-bone-500">{items.length}</span>
          </button>
          {available.map((g) => (
            <button key={g} type="button" aria-pressed={genre === g} onClick={() => choose(g)} className={chip(genre === g)}>
              {GENRES[g]} <span className="text-bone-500">{counts.get(g)}</span>
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {shown.length} jogos{genre ? ` de ${GENRES[genre]}` : ""}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((it) => (
          <li key={it.id}>{it.card}</li>
        ))}
      </ul>
    </>
  );
}
