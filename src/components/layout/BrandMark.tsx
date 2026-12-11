import { useId } from "react";
import { BRAND_PATH, BRAND_VIEWBOX } from "./brand-path";

/** Símbolo da premiação: o "C" do Cellbit Awards em dourado. */
export function BrandMark({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox={BRAND_VIEWBOX} className={className} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8dea6" />
          <stop offset="0.4" stopColor="#e2aa52" />
          <stop offset="0.75" stopColor="#b97d2e" />
          <stop offset="1" stopColor="#7d5019" />
        </linearGradient>
      </defs>
      <path d={BRAND_PATH} fill={`url(#${id}-g)`} fillRule="evenodd" />
    </svg>
  );
}
