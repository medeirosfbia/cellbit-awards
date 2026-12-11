import { Gamepad2, LayoutGrid, UserRound } from "lucide-react";
import type { SearchItemType } from "@/lib/search";

const ICONS = { game: Gamepad2, character: UserRound, category: LayoutGrid } as const;

export function SearchResultIcon({ type, className = "" }: { type: SearchItemType; className?: string }) {
  const Icon = ICONS[type];
  return <Icon aria-hidden className={className} />;
}
