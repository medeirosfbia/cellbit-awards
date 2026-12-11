/** Rótulos compartilhados entre servidor e cliente. */
import type { EntityKind } from "./types";

export const KIND_LABEL: Record<EntityKind, { singular: string; plural: string }> = {
  game: { singular: "Jogo", plural: "Jogos" },
  character: { singular: "Personagem", plural: "Personagens" },
};
