import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Cellbit Awards — página inicial">
      <BrandMark className="h-8 w-auto transition-transform duration-300 group-hover:-translate-y-0.5" />
      <span className="whitespace-nowrap font-display text-xl font-bold uppercase leading-none tracking-wide text-bone-50">
        Cellbit <span className="text-gold-300">Awards</span>
      </span>
    </Link>
  );
}
