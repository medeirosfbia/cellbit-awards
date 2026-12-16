/**
 * Camada de acesso aos dados do Cellbit Awards.
 *
 * Normaliza os JSONs registrados em `data/editions.ts` em um modelo único
 * (edições → categorias → indicados) e agrega jogos/personagens entre edições.
 * Os vencedores são identificados exclusivamente pelos campos `winners` do JSON.
 */
import { editionSources } from "@data/editions";
import coversManifest from "@data/media/covers.json";
import manualManifest from "@data/media/manual.json";
import { twitchVideoId, youtubeId } from "./vod";
import type {
  Category,
  Edition,
  EditionSource,
  Entity,
  EntityKind,
  ImageCredit,
  MethodOutcome,
  Nominee,
} from "./types";

/* ------------------------------------------------------------------ */
/* Rotas                                                               */
/* ------------------------------------------------------------------ */

export function entityHref(kind: EntityKind, id: string): string {
  return kind === "character" ? `/characters/${id}` : `/games/${id}`;
}

export function editionHref(year: number): string {
  return `/editions/${year}`;
}

/* ------------------------------------------------------------------ */
/* Capas                                                               */
/* ------------------------------------------------------------------ */

interface CoverEntry extends ImageCredit {
  file: string;
}

const covers = coversManifest as Record<string, CoverEntry>;
const manual: Record<EntityKind, Record<string, string>> = {
  game: manualManifest.games,
  character: manualManifest.characters,
};
const manualCredits = (manualManifest as { credits?: Record<string, ImageCredit> }).credits ?? {};

/**
 * Imagem de um jogo ou personagem, em ordem de prioridade:
 * 1. campo `image` do JSON da edição;
 * 2. imagem manual em data/media/manual.json;
 * 3. capa baixada por `npm run covers` (data/media/covers.json, só jogos).
 */
function coverFor(kind: EntityKind, id: string, image?: string) {
  if (image) return { image };
  if (manual[kind][id]) {
    const imageCredit = kind === "game" ? manualCredits[id] : undefined;
    return { image: manual[kind][id], ...(imageCredit && { imageCredit }) };
  }
  const entry = kind === "game" ? covers[id] : undefined;
  if (!entry) return {};
  return {
    image: `/images/games/${entry.file}`,
    imageCredit: { source: entry.source, sourceUrl: entry.sourceUrl, author: entry.author },
  };
}

/* ------------------------------------------------------------------ */
/* Normalização                                                        */
/* ------------------------------------------------------------------ */

function outcomeFor(winnerId: string | null | undefined, nomineeId: string): MethodOutcome {
  if (winnerId === null || winnerId === undefined) return "pending";
  return winnerId === nomineeId ? "won" : "not-won";
}

const latestYear = Math.max(...editionSources.map((s) => s.data.edition.year));

export function categoryHref(year: number, categoryId: string): string {
  return `/editions/${year}/categories/${categoryId}`;
}

function buildEdition(source: EditionSource): Edition {
  const { edition, categories } = source.data;
  const characterIds = new Set(source.characterCategoryIds ?? []);
  const methodIds = edition.votingMethods.map((m) => m.id);

  const normalized: Category[] = categories.map((raw, index) => {
    const nomineeKind: EntityKind = characterIds.has(raw.id) ? "character" : "game";
    const held = raw.methods ? methodIds.filter((m) => raw.methods!.includes(m)) : methodIds;
    const nominees: Nominee[] = raw.nominees.map((n) => ({
      id: n.id,
      name: n.name,
      ...coverFor(nomineeKind, n.id, n.image),
      kind: nomineeKind,
      href: entityHref(nomineeKind, n.id),
      ...(n.textOnly && { textOnly: true }),
      outcomes: Object.fromEntries(
        methodIds.map((m) => [
          m,
          held.includes(m) ? outcomeFor(raw.winners[m], n.id) : ("not-held" as const),
        ]),
      ),
    }));

    return {
      id: raw.id,
      name: raw.name,
      position: index + 1,
      editionYear: edition.year,
      nomineeKind,
      nominees,
      methods: held,
      winners: Object.fromEntries(held.map((m) => [m, raw.winners[m] ?? null])),
      note: raw.note,
      vodTimestamps: raw.vodTimestamps,
      href: categoryHref(edition.year, raw.id),
    };
  });

  const nomineeById = new Map(normalized.flatMap((c) => c.nominees).map((n) => [n.id, n]));
  const extraAwards = (edition.extraAwards ?? []).map((a) => {
    const winner = nomineeById.get(a.winner);
    if (!winner) throw new Error(`${edition.year}: prêmio extra "${a.name}" com vencedor desconhecido "${a.winner}"`);
    return { name: a.name, winner, vodTimestamp: a.vodTimestamp };
  });

  return {
    year: edition.year,
    name: edition.name,
    description: edition.description,
    votingMethods: edition.votingMethods,
    categories: normalized,
    featuredCategoryId: source.featuredCategoryId,
    declared: {
      totalCategories: edition.totalCategories,
      nomineesPerCategory: edition.nomineesPerCategory,
    },
    isLatest: edition.year === latestYear,
    href: editionHref(edition.year),
    vod: edition.vod && {
      ...edition.vod,
      youtubeId: youtubeId(edition.vod.url),
      twitchId: twitchVideoId(edition.vod.url),
    },
    extraAwards,
    textCategories: edition.textCategories ?? [],
  };
}

const editions: Edition[] = editionSources
  .map(buildEdition)
  .sort((a, b) => b.year - a.year);

function buildEntities(): Map<string, Entity> {
  const map = new Map<string, Entity>();
  // Percorre da edição mais antiga para a mais recente: o nome exibido
  // é o da indicação mais recente.
  for (const edition of [...editions].reverse()) {
    for (const category of edition.categories) {
      for (const nominee of category.nominees) {
        if (nominee.textOnly) continue;
        const key = `${nominee.kind}:${nominee.id}`;
        const existing = map.get(key);
        const nomination = {
          editionYear: edition.year,
          categoryId: category.id,
          categoryName: category.name,
          categoryHref: category.href,
          outcomes: nominee.outcomes,
        };
        if (existing) {
          existing.name = nominee.name;
          if (nominee.image) {
            existing.image = nominee.image;
            existing.imageCredit = nominee.imageCredit;
          }
          existing.nominations.push(nomination);
        } else {
          map.set(key, {
            id: nominee.id,
            kind: nominee.kind,
            name: nominee.name,
            image: nominee.image,
            imageCredit: nominee.imageCredit,
            href: nominee.href,
            nominations: [nomination],
            extraAwards: [],
          });
        }
      }
    }
    for (const award of edition.extraAwards) {
      map.get(`${award.winner.kind}:${award.winner.id}`)?.extraAwards.unshift({
        editionYear: edition.year,
        name: award.name,
        editionHref: edition.href,
      });
    }
  }
  // Indicações mais recentes primeiro.
  for (const entity of map.values()) {
    entity.nominations.sort((a, b) => b.editionYear - a.editionYear);
  }
  return map;
}

const entities = buildEntities();

/* ------------------------------------------------------------------ */
/* Consultas                                                           */
/* ------------------------------------------------------------------ */

export function getEditions(): Edition[] {
  return editions;
}

export function getLatestEdition(): Edition {
  return editions[0];
}

export function getEdition(year: number): Edition | undefined {
  return editions.find((e) => e.year === year);
}

export function getCategory(edition: Edition, categoryId: string): Category | undefined {
  return edition.categories.find((c) => c.id === categoryId);
}

export function getFeaturedCategory(edition: Edition): Category | undefined {
  return edition.featuredCategoryId
    ? getCategory(edition, edition.featuredCategoryId)
    : undefined;
}

/** A modalidade aconteceu nesta categoria? (Ex.: sem votação do chat → false.) */
export function isHeld(category: Category, methodId: string): boolean {
  return category.methods.includes(methodId);
}

/** Modalidades (da lista dada) que aconteceram nesta categoria. */
export function heldMethods<M extends { id: string }>(category: Category, methods: M[]): M[] {
  return methods.filter((m) => isHeld(category, m.id));
}

/**
 * Vencedor de uma modalidade, ou `null` se o resultado não foi registrado
 * ou se a modalidade não aconteceu na categoria (ver `isHeld`).
 */
export function getWinner(category: Category, methodId: string): Nominee | null {
  const winnerId = category.winners[methodId];
  if (!winnerId) return null;
  return category.nominees.find((n) => n.id === winnerId) ?? null;
}

export function getEntities(kind?: EntityKind): Entity[] {
  const list = [...entities.values()];
  return (kind ? list.filter((e) => e.kind === kind) : list).sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
}

export function getEntity(kind: EntityKind, id: string): Entity | undefined {
  return entities.get(`${kind}:${id}`);
}

export function getEntitiesForEdition(edition: Edition, kind?: EntityKind): Entity[] {
  const keys = new Set<string>();
  for (const category of edition.categories) {
    for (const n of category.nominees) {
      if (n.textOnly) continue;
      if (!kind || n.kind === kind) keys.add(`${n.kind}:${n.id}`);
    }
  }
  return [...keys]
    .map((k) => entities.get(k)!)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export { KIND_LABEL } from "./labels";
