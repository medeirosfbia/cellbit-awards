import { splitName } from "@/lib/format";

/**
 * Exibe o nome exatamente como no JSON, apenas estilizando o trecho
 * entre parênteses (ex.: "Lucia Caminos (Grand Theft Auto VI)").
 */
export function EntityName({ name, className = "" }: { name: string; className?: string }) {
  const { base, detail } = splitName(name);
  return (
    <span className={className}>
      {base}
      {detail && (
        <>
          {" "}
          <span className="font-normal text-bone-400">{detail}</span>
        </>
      )}
    </span>
  );
}
