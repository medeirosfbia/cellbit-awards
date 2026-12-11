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
];
