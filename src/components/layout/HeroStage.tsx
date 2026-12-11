import { BrandMark } from "./BrandMark";

/**
 * Fundo das aberturas: o símbolo da premiação sob um holofote.
 * Tudo vetorial ou em gradiente, para ficar nítido em qualquer tela.
 */
export function HeroStage() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* feixe de luz vindo do alto */}
      <div className="absolute -top-24 right-[8%] h-[140%] w-[42rem] max-w-full origin-top bg-[conic-gradient(from_180deg_at_50%_0%,transparent_150deg,color-mix(in_oklab,var(--color-gold-300)_7%,transparent)_168deg,color-mix(in_oklab,var(--color-gold-300)_12%,transparent)_180deg,color-mix(in_oklab,var(--color-gold-300)_7%,transparent)_192deg,transparent_210deg)]" />
      {/* brilho atrás do símbolo */}
      <div className="absolute right-[6%] top-1/2 size-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-gold-400)_38%,transparent)_0%,color-mix(in_oklab,var(--color-gold-500)_14%,transparent)_35%,transparent_65%)] max-md:right-[-30%] max-md:opacity-50" />
      {/* palco: arco dourado na base */}
      <div className="absolute -bottom-[60%] left-1/2 h-[80%] w-[160%] -translate-x-1/2 rounded-[50%] border-t border-gold-400/30 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--color-gold-600)_22%,transparent),transparent_60%)]" />
      <div className="absolute inset-0 animate-fade">
        <BrandMark className="absolute right-[12%] top-1/2 h-[min(30rem,70%)] w-auto -translate-y-1/2 max-md:right-[-18%] max-md:top-[42%] max-md:h-[45%] max-md:opacity-[0.12] lg:right-[14%]" />
      </div>
    </div>
  );
}
