import { ArrowUpRight, MessageSquareQuote, Play } from "lucide-react";
import Link from "next/link";
import { getEdition } from "@/lib/awards";
import { GENRES, STORE_NAME, type GameInfo } from "@/lib/game-info";
import { formatTimestamp, vodLink } from "@/lib/vod";

/** Resumo e lojas do jogo, no topo da página. */
export function GameSynopsis({ info }: { info: GameInfo }) {
  const { synopsis, synopsisSource, stores = [], genres = [] } = info;
  if (!synopsis && !stores.length && !genres.length) return null;
  return (
    <div className="mt-6 max-w-2xl">
      {genres.length > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2" aria-label="Gêneros">
          {genres.map((g) => (
            <li key={g}>
              <Link
                href={`/games?genero=${g}`}
                className="rounded-full border border-bone-100/15 px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-bone-300 transition-colors hover:border-gold-400/60 hover:text-gold-200"
              >
                {GENRES[g]}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {synopsis && (
        <>
          <p className="text-pretty text-lg leading-relaxed text-bone-100">{synopsis}</p>
          {synopsisSource ? (
            <p className="mt-2 text-xs text-bone-500">
              Resumo do arquivo, com base em{" "}
              <a href={synopsisSource.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-gold-300">
                {synopsisSource.name}
              </a>
              .
            </p>
          ) : (
            stores[0] && (
              <p className="mt-2 text-xs text-bone-500">
                Resumo do arquivo, com base na descrição oficial da {STORE_NAME[stores[0].store]}.
              </p>
            )
          )}
        </>
      )}
      {stores.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Onde comprar">
          {stores.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-bone-100/20 bg-ink-900 px-4 py-2 text-sm text-bone-100 transition-colors hover:border-gold-400/60 hover:text-gold-200"
              >
                {STORE_NAME[s.store]}
                {s.label && <span className="text-bone-400">· {s.label}</span>}
                <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** O que o Cellbit falou do jogo nas cerimônias, com link para o momento no VOD. */
export function CellbitComments({ info }: { info: GameInfo }) {
  const comments = info.cellbit ?? [];
  if (!comments.length) return null;
  return (
    <section aria-labelledby="cellbit-disse" className="mt-12">
      <h2 id="cellbit-disse" className="mb-5 flex items-center gap-2 font-display text-3xl text-bone-50">
        <MessageSquareQuote aria-hidden className="size-6 text-gold-300" />
        O que o Cellbit disse
      </h2>
      <ul className="flex flex-col gap-3">
        {comments.map((c, i) => {
          const vod = getEdition(c.year)?.vod;
          return (
            <li key={i} className="surface flex flex-col gap-2 p-5">
              <p className="text-pretty text-bone-100">{c.text}</p>
              <p className="flex flex-wrap items-center gap-x-3 text-xs text-bone-400">
                <span>Cellbit Awards {c.year}</span>
                {vod && c.vodTimestamp !== undefined && (
                  <a
                    href={vodLink(vod.url, c.vodTimestamp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-gold-300"
                  >
                    <Play aria-hidden className="size-3 fill-current text-gold-300" />
                    No vídeo <span className="font-mono">{formatTimestamp(c.vodTimestamp)}</span>
                  </a>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
