/** Configuração geral do site. */

function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export const site = {
  name: "Cellbit Awards",
  shortName: "Cellbit Awards",
  description:
    "Arquivo e enciclopédia do Cellbit Awards: categorias, indicados, vencedores e estatísticas de cada edição.",
  url: resolveSiteUrl(),
  locale: "pt_BR",
  googleVerification: "google191355800eb3ee9c",
};

/**
 * Seções do arquivo. Cada uma existe em duas versões:
 * - geral, com todas as edições: `/categories`, `/results`...
 * - de uma edição: `/editions/2025/categories`, `/editions/2025/results`...
 */
export const sections = [
  { key: "categories", label: "Categorias" },
  { key: "results", label: "Resultados" },
  { key: "games", label: "Jogos" },
  { key: "characters", label: "Personagens" },
  { key: "stats", label: "Estatísticas" },
] as const;

export type SectionKey = (typeof sections)[number]["key"];

export function isSectionKey(value: string | undefined): value is SectionKey {
  return sections.some((s) => s.key === value);
}

/** Link de uma seção: geral (`year` ausente) ou de uma edição. */
export function sectionHref(key: SectionKey, year?: number | null): string {
  return year ? `/editions/${year}/${key}` : `/${key}`;
}
