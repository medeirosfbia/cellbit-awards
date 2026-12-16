/**
 * Registro de edições do Cellbit Awards.
 *
 * Para adicionar uma nova edição:
 * 1. Crie `data/awards-AAAA.json` no mesmo formato de `awards-2026.json`.
 * 2. Importe o arquivo abaixo e adicione uma entrada em `editionSources`.
 *
 * Os arquivos JSON são a fonte oficial dos dados e não devem ser alterados
 * pelo código. Informações editoriais (categoria em destaque, categorias de
 * personagens) ficam aqui, fora do JSON.
 */
import type { EditionSource, RawEdition } from "@/lib/types";
import awards2019 from "./awards-2019.json";
import awards2020 from "./awards-2020.json";
import awards2022 from "./awards-2022.json";
import awards2023 from "./awards-2023.json";
import awards2025 from "./awards-2025.json";
import awards2026 from "./awards-2026.json";

export const editionSources: EditionSource[] = [
  {
    data: awards2026 as RawEdition,
    featuredCategoryId: "jogo-do-ano",
    characterCategoryIds: ["melhor-personagem"],
  },
  {
    data: awards2025 as RawEdition,
    featuredCategoryId: "jogo-do-ano",
    characterCategoryIds: ["melhor-personagem"],
  },
  {
    data: awards2023 as RawEdition,
    featuredCategoryId: "jogo-do-ano",
    characterCategoryIds: ["design-de-personagem"],
  },
  {
    data: awards2022 as RawEdition,
    featuredCategoryId: "jogo-do-ano",
    characterCategoryIds: ["melhor-personagem"],
  },
  {
    data: awards2020 as RawEdition,
    featuredCategoryId: "jogo-do-ano",
    characterCategoryIds: ["melhor-personagem"],
  },
  {
    data: awards2019 as RawEdition,
    featuredCategoryId: "jogo-do-ano",
  },
];

/** Anos em que não houve Cellbit Awards, com o motivo e a fonte. */
export interface EditionGap {
  year: number;
  reason: string;
  source: { label: string; url: string };
}

export const editionGaps: EditionGap[] = [
  {
    year: 2024,
    reason:
      "Não houve Cellbit Awards em 2024. Por causa do desenvolvimento e do lançamento de Enigma do Medo, Cellbit jogou pouco naquele ano, o que tornou a premiação inviável.",
    source: { label: "Cellbit Updates no X", url: "https://x.com/CellbitUPD/status/1866272520036622513" },
  },
  {
    year: 2021,
    reason:
      "Não houve Cellbit Awards em 2021. Na abertura da edição de 2022, Cellbit diz que a premiação voltou “depois de dois anos”: a edição anterior tinha sido a de 2020.",
    source: { label: "Cellbit Awards 2022, abertura (1:34)", url: "https://www.youtube.com/watch?v=wLBBVC3xKHE&t=94s" },
  },
];
