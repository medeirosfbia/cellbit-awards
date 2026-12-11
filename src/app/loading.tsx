import { Container } from "@/components/ui/Container";

/** Estado de carregamento exibido durante a navegação entre páginas. */
export default function Loading() {
  return (
    <Container className="pt-14" >
      <div role="status" aria-live="polite" className="animate-pulse">
        <span className="sr-only">Carregando…</span>
        <div className="h-3 w-40 rounded bg-ink-700" />
        <div className="mt-6 h-14 w-3/4 max-w-xl rounded bg-ink-800" />
        <div className="mt-4 h-4 w-1/2 max-w-sm rounded bg-ink-800" />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-40 rounded-xl border border-bone-100/5 bg-ink-850" />
          ))}
        </div>
      </div>
    </Container>
  );
}
