import type { Metadata } from "next";
import { ArchiveHome } from "@/components/views/ArchiveHome";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — Arquivo de todas as edições` },
  description: site.description,
  alternates: { canonical: "/" },
};

/**
 * Dado estruturado `WebSite`: é por ele que o Google escolhe o nome do site
 * nos resultados de busca (sem ele, aparece o domínio, "Vercel").
 */
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  alternateName: "Arquivo do Cellbit Awards",
  url: `${site.url}/`,
  inLanguage: "pt-BR",
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ArchiveHome />
    </>
  );
}
