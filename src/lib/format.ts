/** Utilitários de formatação de texto. */

export function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function padNumber(n: number, size = 2): string {
  return String(n).padStart(size, "0");
}

/**
 * Separa um nome no formato "Nome (Origem)" para fins de exibição.
 * O texto original não é alterado — apenas dividido para estilização.
 */
export function splitName(name: string): { base: string; detail?: string } {
  const match = name.match(/^(.*?)\s*(\([^()]*\))$/);
  if (!match || !match[1]) return { base: name };
  return { base: match[1], detail: match[2] };
}

/** Normaliza texto para busca: minúsculas e sem acentos. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function initials(name: string): string {
  const { base } = splitName(name);
  const words = base
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^(the|of|a|o|de|da|do|to|from)$/i.test(w));
  const letters = words.slice(0, 2).map((w) => w[0]!.toUpperCase());
  return letters.join("") || base.slice(0, 2).toUpperCase();
}

/** "2026-12-10" → "10 de dezembro de 2026". */
export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}
