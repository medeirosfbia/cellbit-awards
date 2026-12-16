/**
 * Tipos do Cellbit Awards.
 *
 * Os tipos `Raw*` descrevem exatamente o formato dos arquivos JSON em `/data`.
 * Os demais tipos são o modelo normalizado usado pelas páginas, derivado
 * automaticamente dos dados brutos em `src/lib/awards.ts`.
 */

/* ------------------------------------------------------------------ */
/* Dados brutos (formato dos arquivos JSON)                            */
/* ------------------------------------------------------------------ */

export interface RawVotingMethod {
  id: string;
  name: string;
  description: string;
}

export interface RawNominee {
  id: string;
  name: string;
  /** Caminho opcional de imagem (ex.: "/images/games/big-walk.jpg"). */
  image?: string;
  /**
   * Indicado que não é um jogo (ex.: uma piada): aparece só pelo nome na
   * categoria, sem página própria e fora das listas e estatísticas.
   */
  textOnly?: boolean;
}

export interface RawCategory {
  id: string;
  name: string;
  nominees: RawNominee[];
  /**
   * Modalidades que aconteceram nesta categoria (ids de `edition.votingMethods`).
   * Ausente = todas. Ex.: `["cellbit"]` quando não houve votação do chat.
   */
  methods?: string[];
  /**
   * Vencedor por modalidade de votação (chave = id da modalidade).
   * `null` significa resultado ainda não registrado — e não ausência de premiação.
   * Só inclui as modalidades de `methods`.
   */
  winners: Record<string, string | null>;
  /** Observação editorial exibida na página da categoria. */
  note?: string;
  /**
   * Momentos da categoria no vídeo da edição (`edition.vod`), em segundos:
   * `nominees` = apresentação dos indicados; `winners` = anúncio de cada
   * vencedor, por modalidade de votação.
   */
  vodTimestamps?: {
    nominees?: number;
    winners?: Record<string, number>;
  };
}

/** Vídeo oficial da cerimônia. */
export interface RawVod {
  url: string;
  title?: string;
  channel?: string;
  /** Data da transmissão (AAAA-MM-DD). */
  date?: string;
  /**
   * Fim da premiação no vídeo, em segundos — útil quando o vídeo continua
   * com outro conteúdo (ex.: o The Game Awards logo em seguida).
   */
  end?: number;
  /** Observação sobre o vídeo (ex.: áudio e imagem fora de sincronia). */
  note?: string;
  /** VOD exclusivo para inscritos (ex.: na Twitch); o site mostra um aviso. */
  subscribersOnly?: boolean;
}

/** Vídeo da edição já normalizado (com o id do YouTube, quando houver). */
export interface Vod extends RawVod {
  youtubeId?: string;
  twitchId?: string;
}

/**
 * Prêmio citado fora da cerimônia (ex.: faixa "X também venceu na categoria Y"),
 * sem indicados nem modalidade de votação conhecidos.
 */
export interface RawExtraAward {
  name: string;
  /** Id de um indicado desta edição. */
  winner: string;
  /** Momento do vídeo da edição em que o prêmio é citado, em segundos. */
  vodTimestamp?: number;
}

/**
 * Categoria registrada só em texto (ex.: memes): indicados e vencedores
 * pelo nome, sem páginas, fora das listas de jogos e das estatísticas.
 */
export interface RawTextCategory {
  id: string;
  name: string;
  nominees: string[];
  /** Vencedor por modalidade (nome do indicado). */
  winners: Record<string, string | null>;
  vodTimestamps?: RawCategory["vodTimestamps"];
}

export interface RawEdition {
  edition: {
    name: string;
    year: number;
    description: string;
    totalCategories?: number;
    nomineesPerCategory?: number;
    votingMethods: RawVotingMethod[];
    vod?: RawVod;
    extraAwards?: RawExtraAward[];
    textCategories?: RawTextCategory[];
  };
  categories: RawCategory[];
}

/**
 * Registro de uma edição: o JSON oficial + metadados editoriais que não
 * fazem parte do arquivo de dados (ex.: qual categoria é a principal).
 */
export interface EditionSource {
  data: RawEdition;
  /** Categoria em destaque na página inicial (ex.: "jogo-do-ano"). */
  featuredCategoryId?: string;
  /** Categorias cujos indicados são personagens, e não jogos. */
  characterCategoryIds?: string[];
}

/* ------------------------------------------------------------------ */
/* Modelo normalizado                                                  */
/* ------------------------------------------------------------------ */

export type EntityKind = "game" | "character";

/** Origem de uma capa (registrada em data/media/covers.json). */
export interface ImageCredit {
  source: string;
  sourceUrl: string;
  author: string | null;
}

/**
 * Resultado de um indicado em uma modalidade:
 * - `won`: é o vencedor registrado;
 * - `not-won`: há vencedor registrado e é outro indicado;
 * - `pending`: o resultado da modalidade ainda não foi registrado (null no JSON);
 * - `not-held`: a modalidade não aconteceu nesta categoria (ver `RawCategory.methods`).
 */
export type MethodOutcome = "won" | "not-won" | "pending" | "not-held";

export type VotingMethod = RawVotingMethod;

export interface Nominee {
  id: string;
  name: string;
  image?: string;
  imageCredit?: ImageCredit;
  kind: EntityKind;
  href: string;
  /** Sem página própria (ver `RawNominee.textOnly`). */
  textOnly?: boolean;
  outcomes: Record<string, MethodOutcome>;
}

export interface Category {
  id: string;
  name: string;
  /** Posição (1-based) na ordem do JSON. */
  position: number;
  editionYear: number;
  nomineeKind: EntityKind;
  nominees: Nominee[];
  /** Ids das modalidades que aconteceram nesta categoria, na ordem da edição. */
  methods: string[];
  /** Vencedores apenas das modalidades em `methods`. */
  winners: Record<string, string | null>;
  note?: string;
  vodTimestamps?: RawCategory["vodTimestamps"];
  href: string;
}

export interface Edition {
  year: number;
  name: string;
  description: string;
  votingMethods: VotingMethod[];
  categories: Category[];
  featuredCategoryId?: string;
  declared: {
    totalCategories?: number;
    nomineesPerCategory?: number;
  };
  isLatest: boolean;
  href: string;
  vod?: Vod;
  extraAwards: ExtraAward[];
  textCategories: RawTextCategory[];
}

export interface ExtraAward {
  name: string;
  winner: Nominee;
  vodTimestamp?: number;
}

export interface Nomination {
  editionYear: number;
  categoryId: string;
  categoryName: string;
  categoryHref: string;
  outcomes: Record<string, MethodOutcome>;
}

export interface Entity {
  id: string;
  kind: EntityKind;
  name: string;
  image?: string;
  imageCredit?: ImageCredit;
  href: string;
  nominations: Nomination[];
  /** Prêmios extras (ver `RawExtraAward`), mais recentes primeiro. */
  extraAwards: { editionYear: number; name: string; editionHref: string }[];
}
