import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SearchTrigger } from "@/components/search/SearchTrigger";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-start py-24 sm:py-32">
      <p className="eyebrow">Erro 404</p>
      <h1 className="mt-4 font-display text-6xl font-bold uppercase leading-none text-bone-50 sm:text-8xl">
        Página não <span className="text-gold-300">encontrada</span>
      </h1>
      <p className="mt-6 max-w-md text-bone-300">
        Este endereço não existe no arquivo. O jogo, personagem ou categoria pode ter sido digitado
        de forma diferente.
      </p>
      <div className="mt-8 w-full max-w-md">
        <SearchTrigger variant="hero" />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="rounded-full bg-gold-300 px-5 py-2.5 text-sm font-medium text-ink-950 hover:bg-gold-200">
          Voltar ao início
        </Link>
        <Link href="/categories" className="rounded-full border border-bone-100/15 px-5 py-2.5 text-sm text-bone-100 hover:border-gold-400/50">
          Ver categorias
        </Link>
      </div>
    </Container>
  );
}
