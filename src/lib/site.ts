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
};

export const navigation = [
  { href: "/categories", label: "Categorias" },
  { href: "/results", label: "Resultados" },
  { href: "/games", label: "Jogos" },
  { href: "/characters", label: "Personagens" },
  { href: "/stats", label: "Estatísticas" },
  { href: "/editions", label: "Edições" },
] as const;
