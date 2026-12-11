/** Parâmetros das rotas de edição (`/editions/[year]/...`). */
import { getEdition, getEditions } from "./awards";

export function editionStaticParams() {
  return getEditions().map((e) => ({ year: String(e.year) }));
}

export async function editionFromParams(params: Promise<{ year: string }>) {
  const { year } = await params;
  return getEdition(Number(year));
}
