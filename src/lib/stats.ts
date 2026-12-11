/**
 * Estatísticas calculadas automaticamente a partir dos dados.
 * Nenhum número exibido no site é digitado manualmente.
 */
import { getEditions, getEntities, getEntitiesForEdition, getWinner, isHeld } from "./awards";
import type { Category, Edition, Entity, Nomination, Nominee, VotingMethod } from "./types";

export interface EntityTally {
  nominations: number;
  winsByMethod: Record<string, number>;
  totalWins: number;
  /** Categorias em que venceu em todas as modalidades. */
  sweeps: number;
}

export function tallyNominations(
  nominations: Nomination[],
  methods: VotingMethod[],
): EntityTally {
  const winsByMethod: Record<string, number> = Object.fromEntries(
    methods.map((m) => [m.id, 0]),
  );
  let sweeps = 0;
  for (const n of nominations) {
    let wonAll = methods.length > 1;
    for (const m of methods) {
      if (n.outcomes[m.id] === "won") winsByMethod[m.id] = (winsByMethod[m.id] ?? 0) + 1;
      else wonAll = false;
    }
    if (wonAll) sweeps++;
  }
  return {
    nominations: nominations.length,
    winsByMethod,
    totalWins: Object.values(winsByMethod).reduce((a, b) => a + b, 0),
    sweeps,
  };
}

export interface RankedEntity {
  rank: number;
  entity: Entity;
  tally: EntityTally;
}

/** Ranking por competição (empates dividem a mesma posição: 1, 1, 3...). */
function rank(
  items: { entity: Entity; tally: EntityTally }[],
  score: (t: EntityTally) => number,
): RankedEntity[] {
  const sorted = [...items].sort(
    (a, b) =>
      score(b.tally) - score(a.tally) ||
      a.entity.name.localeCompare(b.entity.name, "pt-BR"),
  );
  let lastScore = Number.NaN;
  let lastRank = 0;
  return sorted.map((item, index) => {
    const s = score(item.tally);
    if (s !== lastScore) {
      lastRank = index + 1;
      lastScore = s;
    }
    return { rank: lastRank, ...item };
  });
}

export interface CategoryWinner {
  category: Category;
  nominee: Nominee;
}

export interface EditionStats {
  totalCategories: number;
  totalNominations: number;
  uniqueGames: number;
  uniqueCharacters: number;
  uniqueNominees: number;
  /**
   * Por modalidade: resultados registrados e pendentes (entre as categorias em
   * que ela aconteceu) e categorias em que ela não aconteceu.
   */
  methods: { method: VotingMethod; registered: number; pending: number; notHeld: number }[];
  totalRegisteredResults: number;
  totalPendingResults: number;
  /** Categorias (com todas as modalidades) em que o mesmo indicado venceu todas. */
  sweeps: CategoryWinner[];
  /** Categorias com todas as modalidades registradas e vencedores diferentes. */
  splitDecisions: Category[];
  /** Pares categoria/modalidade sem resultado registrado. */
  pendingResults: { category: Category; method: VotingMethod }[];
  mostNominated: RankedEntity[];
  mostWins: RankedEntity[];
}

export function computeEditionStats(edition: Edition): EditionStats {
  return computeStats(
    edition.categories,
    edition.votingMethods,
    getEntitiesForEdition(edition),
    (n) => n.editionYear === edition.year,
  );
}

/** Modalidades de votação de todas as edições (sem repetir ids). */
export function allVotingMethods(): VotingMethod[] {
  const byId = new Map<string, VotingMethod>();
  for (const e of getEditions()) for (const m of e.votingMethods) if (!byId.has(m.id)) byId.set(m.id, m);
  return [...byId.values()];
}

/** Estatísticas somando todas as edições. */
export function computeAllTimeStats(): EditionStats {
  return computeStats(
    getEditions().flatMap((e) => e.categories),
    allVotingMethods(),
    getEntities(),
    () => true,
  );
}

function computeStats(
  categories: Category[],
  votingMethods: VotingMethod[],
  entities: Entity[],
  includeNomination: (n: Nomination) => boolean,
): EditionStats {
  const tallies = entities.map((entity) => ({
    entity,
    tally: tallyNominations(entity.nominations.filter(includeNomination), votingMethods),
  }));

  const methods = votingMethods.map((method) => {
    const held = categories.filter((c) => isHeld(c, method.id));
    const registered = held.filter((c) => c.winners[method.id] !== null).length;
    return {
      method,
      registered,
      pending: held.length - registered,
      notHeld: categories.length - held.length,
    };
  });

  const sweeps: CategoryWinner[] = [];
  const splitDecisions: Category[] = [];
  const pendingResults: EditionStats["pendingResults"] = [];

  for (const category of categories) {
    const winners = votingMethods.map((m) => getWinner(category, m.id));
    votingMethods.forEach((m, i) => {
      if (!winners[i] && isHeld(category, m.id)) pendingResults.push({ category, method: m });
    });
    // Vitória dupla / decisão dividida só faz sentido com todas as modalidades.
    if (votingMethods.length < 2 || winners.some((w) => w === null)) continue;
    const ids = new Set(winners.map((w) => w!.id));
    if (ids.size === 1) sweeps.push({ category, nominee: winners[0]! });
    else splitDecisions.push(category);
  }

  return {
    totalCategories: categories.length,
    totalNominations: categories.reduce((sum, c) => sum + c.nominees.length, 0),
    uniqueGames: entities.filter((e) => e.kind === "game").length,
    uniqueCharacters: entities.filter((e) => e.kind === "character").length,
    uniqueNominees: entities.length,
    methods,
    totalRegisteredResults: methods.reduce((s, m) => s + m.registered, 0),
    totalPendingResults: methods.reduce((s, m) => s + m.pending, 0),
    sweeps,
    splitDecisions,
    pendingResults,
    mostNominated: rank(tallies, (t) => t.nominations),
    mostWins: rank(
      tallies.filter((t) => t.tally.totalWins > 0),
      (t) => t.totalWins,
    ),
  };
}
