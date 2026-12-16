import Link from "next/link";
import { Cover } from "@/components/ui/Cover";
import { EntityName } from "@/components/ui/EntityName";
import type { Category, VotingMethod } from "@/lib/types";
import { OutcomeBadges } from "./Badges";

/** Lista dos indicados de uma categoria, na ordem do JSON, com destaque aos vencedores. */
export function NomineeList({
  category,
  methods,
  size = "md",
}: {
  category: Category;
  methods: VotingMethod[];
  size?: "sm" | "md";
}) {
  return (
    <ol className={size === "sm" ? "flex flex-col gap-1.5" : "flex flex-col gap-2.5"}>
      {category.nominees.map((nominee) => {
        const isWinner = methods.some((m) => nominee.outcomes[m.id] === "won");
        const className = `group flex items-center gap-3 rounded-lg border transition-colors ${
                size === "sm" ? "px-2.5 py-2" : "p-3 sm:gap-4"
              } ${
                isWinner
                  ? "border-gold-500/35 bg-gold-900/30 hover:border-gold-400/60"
                  : nominee.textOnly
                    ? "border-transparent"
                    : "border-transparent hover:border-bone-100/10 hover:bg-ink-800"
              }`;
        const content = (
            <>
              {size === "md" && (
                <Cover
                  name={nominee.name}
                  image={nominee.image}
                  kind={nominee.kind}
                  size="sm"
                  className="aspect-[2/3] w-10 shrink-0 sm:w-11"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <EntityName
                  name={nominee.name}
                  className={`min-w-0 text-pretty ${size === "sm" ? "text-sm" : "text-base"} ${
                    isWinner ? "font-medium text-bone-50" : "text-bone-200"
                  } ${nominee.textOnly ? "" : "transition-colors group-hover:text-gold-200"}`}
                />
                <OutcomeBadges outcomes={nominee.outcomes} methods={methods} />
              </div>
            </>
        );
        return (
          <li key={nominee.id}>
            {nominee.textOnly ? (
              <div className={className} title="Não é um jogo: sem página no arquivo">
                {content}
              </div>
            ) : (
              <Link href={nominee.href} className={className}>
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
