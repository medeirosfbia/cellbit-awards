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
            Projeto de fã feito por{" "}
            <a
              href="https://github.com/medeirosfbia"
              target="_blank"
              rel="noopener noreferrer"
              className="text-bone-300 underline decoration-bone-100/20 underline-offset-2 hover:text-gold-200"
            >
              Beatriz Faria
            </a>
            . Não é oficial nem afiliado ao Cellbit.
          </p>
          <p className="mt-3 text-xs text-bone-500">
            Encontrou um erro?{" "}
            <a
              href="https://github.com/medeirosfbia/cellbit-awards/issues/new/choose"
              target="_blank"
              rel="noopener noreferrer"
              className="text-bone-300 underline decoration-bone-100/20 underline-offset-2 hover:text-gold-200"
            >
              Abra uma issue
            </a>{" "}
            ou fale comigo:{" "}
            <a
              href="mailto:cellbitawards.arquivo@gmail.com"
              className="text-bone-300 underline decoration-bone-100/20 underline-offset-2 hover:text-gold-200"
            >
              cellbitawards.arquivo@gmail.com
            </a>{" "}
            ou <span className="text-bone-300">medeirosfbia</span> em todas as redes.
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
