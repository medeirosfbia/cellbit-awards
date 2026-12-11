/** Geração do índice de pesquisa (somente servidor / build). */
import { getEditions, getEntities } from "./awards";
import { normalize, plural } from "./format";
import type { SearchItem } from "./search";

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  for (const entity of getEntities()) {
    const categories = entity.nominations.map((n) => n.categoryName);
    items.push({
      type: entity.kind,
      id: entity.id,
      title: entity.name,
      subtitle: `${plural(entity.nominations.length, "indicação", "indicações")} · ${[
        ...new Set(categories),
      ].join(", ")}`,
      href: entity.href,
      haystack: normalize(entity.name),
    });
  }

  for (const edition of getEditions()) {
    for (const category of edition.categories) {
      items.push({
        type: "category",
        id: `${edition.year}-${category.id}`,
        title: category.name,
        subtitle: `Edição ${edition.year} · ${plural(category.nominees.length, "indicado", "indicados")}`,
        href: category.href,
        haystack: normalize(category.name),
      });
    }
  }

  return items;
}
