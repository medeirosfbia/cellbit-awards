/**
 * Informações extras dos jogos (data/games.json): resumo próprio, lojas e
 * comentários do Cellbit nos VODs. Ficam fora dos JSONs das edições.
 */
import gamesManifest from "@data/games.json";

export type StoreId = "steam" | "nintendo" | "playstation" | "epic" | "rockstar" | "redcandle";

export interface StoreLink {
  store: StoreId;
  url: string;
  /** Complemento do nome da loja (ex.: "versão DX", "The 13th Doll"). */
  label?: string;
}

export interface CellbitComment {
  /** Edição em cujo VOD o comentário foi feito. */
  year: number;
  text: string;
  /** Momento no VOD da edição, em segundos. */
  vodTimestamp?: number;
}

export interface GameInfo {
  /** Resumo próprio, escrito a partir de `synopsisSource` ou, sem ela, da descrição oficial de `stores[0]`. */
  synopsis?: string;
  /** Fonte do resumo quando ela não é a primeira loja. */
  synopsisSource?: { name: string; url: string };
  /** Gêneros (ids de GENRES), para filtrar a lista de jogos. */
  genres?: GenreId[];
  stores?: StoreLink[];
  cellbit?: CellbitComment[];
}

export const STORE_NAME: Record<StoreId, string> = {
  steam: "Steam",
  nintendo: "Nintendo eShop",
  playstation: "PlayStation Store",
  epic: "Epic Games Store",
  rockstar: "Rockstar Games",
  redcandle: "Red Candle E-Shop",
};

/** Gêneros usados para filtrar a lista de jogos, na ordem dos botões. */
export const GENRES = {
  terror: "Terror",
  "quebra-cabeca": "Quebra-cabeça",
  investigacao: "Investigação",
  narrativa: "Narrativa",
  cooperativo: "Cooperativo",
  acao: "Ação",
  rpg: "RPG",
  soulslike: "Soulslike",
  roguelike: "Roguelike",
  plataforma: "Plataforma",
  "mundo-aberto": "Mundo aberto",
  comedia: "Comédia",
} as const;

export type GenreId = keyof typeof GENRES;

const games = (gamesManifest as { games: Record<string, GameInfo> }).games;

export function getGameInfo(id: string): GameInfo | undefined {
  return games[id];
}
