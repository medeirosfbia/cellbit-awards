import Link from "next/link";
import { Award, CircleDashed, Minus } from "lucide-react";
import { OutcomeBadges } from "@/components/awards/Badges";
import { methodMeta, TONE_ICON } from "@/components/awards/method-meta";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Cover } from "@/components/ui/Cover";
import { EntityName } from "@/components/ui/EntityName";
import { CellbitComments, GameSynopsis } from "@/components/awards/GameInfo";
import { getEdition, getEditions, KIND_LABEL } from "@/lib/awards";
import { getGameInfo } from "@/lib/game-info";
import { tallyNominations } from "@/lib/stats";
import type { Entity, MethodOutcome, VotingMethod } from "@/lib/types";

function OutcomeText({ outcome }: { outcome: MethodOutcome }) {
  if (outcome === "won") return <span className="font-medium text-gold-200">Venceu</span>;
  if (outcome === "not-held") return <span className="text-bone-500">Sem votação</span>;
  if (outcome === "pending")
    return (
      <span className="inline-flex items-center gap-1 italic text-bone-500">
        <CircleDashed aria-hidden className="size-3" /> Não registrado
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-bone-400">
      <Minus aria-hidden className="size-3" /> Não venceu
    </span>
  );
}

/** Página individual de jogo ou personagem. */
export function EntityView({ entity }: { entity: Entity }) {
  const label = KIND_LABEL[entity.kind];
  const listHref = entity.kind === "character" ? "/characters" : "/games";

  // Modalidades de todas as edições em que o indicado aparece (sem repetição).
  const methods: VotingMethod[] = [];
  for (const edition of getEditions()) {
    if (!entity.nominations.some((n) => n.editionYear === edition.year)) continue;
    for (const m of edition.votingMethods) {
      if (!methods.some((x) => x.id === m.id)) methods.push(m);
    }
  }
  const tally = tallyNominations(entity.nominations, methods);

  const years = [...new Set(entity.nominations.map((n) => n.editionYear))];
  const info = entity.kind === "game" ? getGameInfo(entity.id) : undefined;

  return (
    <Container className="pt-10 sm:pt-14">
      <Breadcrumbs
        items={[
          { href: "/", label: "Início" },
          { href: listHref, label: label.plural },
          { label: entity.name },
        ]}
      />

      <header className="grid animate-rise gap-8 border-b border-bone-100/8 pb-12 md:grid-cols-[260px_1fr] md:gap-12">
        <figure className="w-full max-w-[260px]">
          <Cover
            name={entity.name}
            image={entity.image}
            kind={entity.kind}
            size="lg"
            className="aspect-[2/3] w-full"
            priority
          />
          {entity.imageCredit && (
            <figcaption className="mt-2 text-[0.6875rem] text-bone-500">
              Capa:{" "}
              <a
                href={entity.imageCredit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-bone-500/40 underline-offset-2 hover:text-gold-300"
              >
                {entity.imageCredit.source}
              </a>
              {entity.imageCredit.author && ` · ${entity.imageCredit.author}`}
            </figcaption>
          )}
        </figure>
        <div className="flex flex-col">
          <p className="eyebrow">{label.singular}</p>
          <h1 className="mt-4 text-balance font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight text-bone-50 sm:text-7xl">
            <EntityName name={entity.name} />
          </h1>
          {info && <GameSynopsis info={info} />}
          <div className="mt-5 flex flex-wrap gap-2">
            {tally.sweeps > 0 && (
              <span className="rounded-full border border-gold-400/50 bg-gold-900 px-3 py-1 text-xs text-gold-200">
                {tally.sweeps} {tally.sweeps === 1 ? "vitória dupla" : "vitórias duplas"} (Chat e Cellbit)
              </span>
            )}
          </div>
          <dl className="mt-auto grid grid-cols-1 gap-3 pt-8 sm:grid-cols-3">
            <div className="surface p-4">
              <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-bone-400">
                Indicações
              </dt>
              <dd className="mt-3 font-display text-5xl leading-none tabular-nums text-gold-200">
                {tally.nominations}
              </dd>
            </div>
            {methods.map((m) => {
              const meta = methodMeta(m);
              return (
                <div key={m.id} className="surface p-4">
                  <dt className="flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-bone-400">
                    <meta.icon aria-hidden className={`size-3.5 ${TONE_ICON[meta.tone]}`} />
                    {meta.winsLabel}
                  </dt>
                  <dd className="mt-3 font-display text-5xl leading-none tabular-nums text-bone-50">
                    {tally.winsByMethod[m.id] ?? 0}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </header>

      {info && <CellbitComments info={info} />}

      {years.map((year) => {
        const edition = getEdition(year)!;
        const editionMethods = edition.votingMethods;
        const nominations = entity.nominations.filter((n) => n.editionYear === year);
        return (
          <section key={year} aria-labelledby={`ed-${year}`} className="mt-12">
            <h2 id={`ed-${year}`} className="mb-5 flex items-baseline gap-3">
              <span className="font-display text-3xl text-bone-50">Indicações</span>
              <Link href={edition.href} className="eyebrow hover:text-gold-200">
                {edition.name} {year}
              </Link>
            </h2>
            <ul className="flex flex-col gap-3">
              {nominations.map((n) => (
                <li
                  key={n.categoryId}
                  className={`surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${
                    editionMethods.some((m) => n.outcomes[m.id] === "won") ? "border-gold-500/30" : ""
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <Link href={n.categoryHref} className="font-display text-2xl leading-tight text-bone-50 hover:text-gold-200">
                      {n.categoryName}
                    </Link>
                    <OutcomeBadges outcomes={n.outcomes} methods={editionMethods} />
                  </div>
                  <dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-1 text-sm sm:min-w-[300px]">
                    {editionMethods.map((m) => {
                      const meta = methodMeta(m);
                      return (
                        <div key={m.id} className="flex flex-col gap-0.5">
                          <dt className="flex items-center gap-1.5 text-xs text-bone-400">
                            <meta.icon aria-hidden className={`size-3 ${TONE_ICON[meta.tone]}`} />
                            {m.name}
                          </dt>
                          <dd>
                            <OutcomeText outcome={n.outcomes[m.id]} />
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </li>
              ))}
              {entity.extraAwards
                .filter((a) => a.editionYear === year)
                .map((a) => (
                  <li key={a.name} className="surface flex flex-col gap-2 border-gold-500/30 p-5">
                    <Link
                      href={`${a.editionHref}#outros-premios`}
                      className="font-display text-2xl leading-tight text-bone-50 hover:text-gold-200"
                    >
                      {a.name}
                    </Link>
                    <p className="flex items-center gap-1.5 text-sm text-bone-300">
                      <Award aria-hidden className="size-3.5 text-gold-300" />
                      <span className="font-medium text-gold-200">Venceu</span> · prêmio extra, anunciado
                      fora da cerimônia (sem indicados nem modalidade registrados)
                    </p>
                  </li>
                ))}
            </ul>
          </section>
        );
      })}
    </Container>
  );
}
