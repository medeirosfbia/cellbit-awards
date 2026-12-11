import Image from "next/image";
import { Gamepad2, UserRound } from "lucide-react";
import { initials } from "@/lib/format";
import type { EntityKind } from "@/lib/types";

/**
 * Capa de um jogo/personagem. Usa a imagem do JSON quando disponível;
 * caso contrário, exibe uma capa tipográfica neutra (nunca uma imagem aleatória).
 */
export function Cover({
  name,
  image,
  kind,
  size = "md",
  className = "",
  priority = false,
}: {
  name: string;
  image?: string;
  kind: EntityKind;
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
}) {
  const Icon = kind === "character" ? UserRound : Gamepad2;
  const text = { sm: "text-sm", md: "text-3xl", lg: "text-7xl" }[size];
  const icon = { sm: "hidden", md: "size-3.5", lg: "size-5" }[size];

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-bone-100/10 bg-ink-800 ${className}`}
    >
      {image ? (
        <Image
          src={image}
          alt={`Capa de ${name}`}
          fill
          priority={priority}
          sizes={size === "lg" ? "(min-width: 768px) 360px, 100vw" : "160px"}
          className="object-cover"
        />
      ) : (
        <div aria-hidden className="absolute inset-0 flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--color-gold-500)_14%,transparent),transparent_65%)]" />
          <div className="absolute inset-2 rounded-md border border-gold-500/15" />
          <span className={`relative font-display ${text} tracking-tight text-gold-300/80`}>
            {initials(name)}
          </span>
          <Icon className={`absolute bottom-2 right-2 text-bone-500 ${icon}`} />
        </div>
      )}
    </div>
  );
}
