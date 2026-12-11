"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-24 sm:py-32">
      <p className="eyebrow">Erro inesperado</p>
      <h1 className="mt-4 font-display text-5xl leading-none text-bone-50 sm:text-7xl">
        Algo saiu do roteiro.
      </h1>
      <p className="mt-6 max-w-md text-bone-300">Não foi possível carregar esta página.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-gold-300 px-5 py-2.5 text-sm font-medium text-ink-950 hover:bg-gold-200"
        >
          Tentar novamente
        </button>
        <Link href="/" className="rounded-full border border-bone-100/15 px-5 py-2.5 text-sm text-bone-100 hover:border-gold-400/50">
          Voltar ao início
        </Link>
      </div>
    </Container>
  );
}
