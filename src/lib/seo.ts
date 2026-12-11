/** Textos de descrição (SEO) gerados a partir dos dados. */
import { getWinner, heldMethods } from "./awards";
import { tallyNominations } from "./stats";
import type { Category, Edition, Entity, VotingMethod } from "./types";

export function categoryDescription(edition: Edition, category: Category): string {
  const parts = heldMethods(category, edition.votingMethods).map((m) => {
    const w = getWinner(category, m.id);
    return `${m.name}: ${w ? w.name : "não registrado"}`;
  });
  return `${category.name} no ${edition.name} ${edition.year}. ${category.nominees.length} indicados. ${parts.join(". ")}.`;
}

export function entityDescription(entity: Entity, methods: VotingMethod[]): string {
  const t = tallyNominations(entity.nominations, methods);
  const cats = [...new Set(entity.nominations.map((n) => n.categoryName))].join(", ");
  const wins = methods.map((m) => `${t.winsByMethod[m.id] ?? 0} em ${m.name}`).join(", ");
  return `${entity.name} no Cellbit Awards: ${t.nominations} ${
    t.nominations === 1 ? "indicação" : "indicações"
  } (${cats}). Vitórias: ${wins}.`;
}
