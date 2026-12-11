import { Award, Crown, MessagesSquare, type LucideIcon } from "lucide-react";
import type { VotingMethod } from "@/lib/types";

export type MethodTone = "silver" | "gold";

interface MethodMeta {
  icon: LucideIcon;
  /** Rótulo curto (ex.: "Chat"). */
  short: string;
  tone: MethodTone;
  /** Rótulo do total de vitórias (ex.: "Vitórias pelo Chat"). */
  winsLabel: string;
}

/** Identidade visual de cada modalidade de votação, por id. */
const META: Record<string, MethodMeta> = {
  chat: { icon: MessagesSquare, short: "Chat", tone: "silver", winsLabel: "Vitórias pelo Chat" },
  cellbit: { icon: Crown, short: "Cellbit", tone: "gold", winsLabel: "Escolhas do Cellbit" },
};

export function methodMeta(method: VotingMethod): MethodMeta {
  return (
    META[method.id] ?? {
      icon: Award,
      short: method.name,
      tone: "gold",
      winsLabel: `Vitórias — ${method.name}`,
    }
  );
}

/** Classe de cor do ícone de cada tom. */
export const TONE_ICON: Record<MethodTone, string> = {
  silver: "text-silver-300",
  gold: "text-gold-400",
};
