#!/usr/bin/env node
/**
 * Percorre o site a partir da página inicial e verifica se todos os links
 * internos respondem com sucesso. Também confere se rotas inexistentes
 * retornam 404.
 *
 * Uso (com o site rodando):
 *   npm run build && npm start
 *   npm run check:links                # usa http://localhost:3000
 *   npm run check:links -- https://seu-site.vercel.app
 */
const base = new URL(process.argv[2] ?? "http://localhost:3000");

const seen = new Set();
const queue = ["/", "/search", "/sitemap.xml", "/robots.txt"];
const broken = [];

function extractLinks(html) {
  const links = [];
  for (const match of html.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)) {
    const href = match[1].replaceAll("&amp;", "&");
    if (href.startsWith("/_next/") || href.startsWith("//")) continue;
    let url;
    try {
      url = new URL(href, base);
    } catch {
      continue;
    }
    if (url.origin !== base.origin) continue;
    links.push(url.pathname + url.search);
  }
  return links;
}

while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);
  const res = await fetch(new URL(path, base), { redirect: "manual" });
  if (res.status >= 400) {
    broken.push(`${res.status} ${path}`);
    continue;
  }
  if ((res.headers.get("content-type") ?? "").includes("text/html")) {
    for (const link of extractLinks(await res.text())) if (!seen.has(link)) queue.push(link);
  }
}

for (const path of [
  "/games/jogo-inexistente",
  "/categories/categoria-inexistente",
  "/editions/2026/categories/categoria-inexistente",
  "/editions/1999",
  "/editions/1999/results",
]) {
  const res = await fetch(new URL(path, base));
  if (res.status !== 404) broken.push(`esperado 404, recebido ${res.status}: ${path}`);
}

console.log(`${seen.size} páginas verificadas em ${base.origin}`);
if (broken.length) {
  for (const b of broken) console.error(`✗ ${b}`);
  process.exit(1);
}
console.log("Nenhum link quebrado.");
