import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getEditions } from "@/lib/awards";
import { sectionHref, sections } from "@/lib/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  const editions = getEditions();
  return (
    <footer className="mt-24 border-t border-bone-100/8">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm text-bone-400">
            Arquivo e enciclopédia da premiação de jogos apresentada por Cellbit:
            categorias, indicados e vencedores de cada edição.
          </p>
          <p className="mt-3 text-xs text-bone-500">
            Projeto de fã feito por Beatriz Faria. Não é oficial nem afiliado ao Cellbit.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <p className="eyebrow mb-3">Todas as edições</p>
          <ul className="flex flex-col gap-2 text-sm">
            {sections.map((item) => (
              <li key={item.key}>
                <Link href={sectionHref(item.key)} className="text-bone-300 hover:text-gold-200">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/search" className="text-bone-300 hover:text-gold-200">
                Pesquisa
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-3">Edições</p>
          <ul className="flex flex-col gap-2 text-sm">
            {editions.map((e) => (
              <li key={e.year}>
                <Link href={e.href} className="text-bone-300 hover:text-gold-200">
                  {e.name} {e.year}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
