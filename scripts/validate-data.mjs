#!/usr/bin/env node
/**
 * Valida a consistência dos arquivos de edição em /data (awards-AAAA.json).
 * Executado automaticamente antes de `npm run build`.
 *
 * Verifica:
 * - campos obrigatórios e ids únicos;
 * - quantidade de categorias e de indicados declarada na edição;
 * - modalidades de votação presentes em `winners` (todas, ou as de `methods`
 *   quando a categoria não teve todas as modalidades);
 * - vencedores (não nulos) existentes entre os indicados da categoria;
 * - o mesmo id sempre com o mesmo nome dentro da edição;
 * - tempos do vídeo (vodTimestamps): segundos válidos, modalidades declaradas
 *   e edition.vod presente;
 * - prêmios extras (edition.extraAwards) com vencedor entre os indicados da edição;
 * - categorias só em texto (edition.textCategories) com vencedores entre os indicados.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const files = readdirSync(dataDir).filter((f) => /^awards-\d{4}\.json$/.test(f));

const errors = [];
const warnings = [];
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

if (files.length === 0) errors.push("Nenhum arquivo data/awards-AAAA.json encontrado.");

for (const file of files) {
  const where = (msg) => `${file}: ${msg}`;
  let data;
  try {
    data = JSON.parse(readFileSync(join(dataDir, file), "utf8"));
  } catch (e) {
    errors.push(where(`JSON inválido (${e.message})`));
    continue;
  }

  const { edition, categories } = data;
  if (!edition || !Array.isArray(categories)) {
    errors.push(where("esperado { edition, categories[] }"));
    continue;
  }
  if (`awards-${edition.year}.json` !== file)
    errors.push(where(`edition.year (${edition.year}) não corresponde ao nome do arquivo`));

  const methods = (edition.votingMethods ?? []).map((m) => m.id);
  if (edition.vod !== undefined && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be|twitch\.tv)\//.test(edition.vod.url ?? ""))
    errors.push(where("edition.vod.url deve ser um link do YouTube ou da Twitch"));
  if (edition.vod?.subscribersOnly !== undefined && typeof edition.vod.subscribersOnly !== "boolean")
    errors.push(where("edition.vod.subscribersOnly deve ser true ou false"));
  if (edition.vod?.end !== undefined && !(Number.isInteger(edition.vod.end) && edition.vod.end > 0))
    errors.push(where("edition.vod.end deve ser um número de segundos"));
  const isSec = (v) => Number.isInteger(v) && v >= 0;
  if (methods.length === 0) errors.push(where("edition.votingMethods está vazio"));

  if (edition.totalCategories !== undefined && edition.totalCategories !== categories.length)
    errors.push(
      where(`totalCategories = ${edition.totalCategories}, mas há ${categories.length} categorias`),
    );

  const categoryIds = new Set();
  const namesById = new Map();

  for (const c of categories) {
    const at = (msg) => where(`categoria "${c.id}": ${msg}`);
    if (!c.id || !slug.test(c.id)) errors.push(at("id ausente ou fora do formato slug"));
    if (categoryIds.has(c.id)) errors.push(at("id de categoria duplicado"));
    categoryIds.add(c.id);
    if (!c.name) errors.push(at("nome ausente"));

    const nominees = c.nominees ?? [];
    if (
      edition.nomineesPerCategory !== undefined &&
      nominees.length !== edition.nomineesPerCategory
    )
      errors.push(at(`${nominees.length} indicados (esperado ${edition.nomineesPerCategory})`));

    const ids = new Set();
    for (const n of nominees) {
      if (!n.id || !slug.test(n.id)) errors.push(at(`indicado com id inválido: ${JSON.stringify(n)}`));
      if (!n.name) errors.push(at(`indicado "${n.id}" sem nome`));
      if (ids.has(n.id)) errors.push(at(`indicado "${n.id}" duplicado`));
      if (n.textOnly !== undefined && n.textOnly !== true) errors.push(at(`indicado "${n.id}": textOnly deve ser true`));
      ids.add(n.id);
      const known = namesById.get(n.id);
      if (known && known !== n.name)
        warnings.push(at(`id "${n.id}" aparece com nomes diferentes: "${known}" / "${n.name}"`));
      else namesById.set(n.id, n.name);
    }

    let held = methods;
    if (c.methods !== undefined) {
      if (!Array.isArray(c.methods) || c.methods.length === 0)
        errors.push(at("methods deve ser uma lista não vazia de modalidades"));
      else {
        for (const m of c.methods)
          if (!methods.includes(m)) errors.push(at(`methods: "${m}" não é uma modalidade declarada`));
        held = methods.filter((m) => c.methods.includes(m));
      }
    }

    const winners = c.winners ?? {};
    for (const m of held) {
      if (!(m in winners)) errors.push(at(`winners.${m} ausente (use null se não registrado)`));
    }
    for (const [m, winner] of Object.entries(winners)) {
      if (!methods.includes(m)) errors.push(at(`winners.${m} não é uma modalidade declarada`));
      else if (!held.includes(m)) errors.push(at(`winners.${m}, mas a modalidade não está em methods`));
      if (winner !== null && !ids.has(winner))
        errors.push(at(`winners.${m} = "${winner}" não está entre os indicados`));
    }
  }

  for (const c of categories) {
    const t = c.vodTimestamps;
    if (t === undefined) continue;
    const at = (msg) => where(`categoria "${c.id}": vodTimestamps ${msg}`);
    if (!edition.vod) errors.push(at("definido, mas edition.vod está ausente"));
    if (t.nominees !== undefined && !isSec(t.nominees)) errors.push(at("nominees não é um número de segundos"));
    const held = c.methods ? methods.filter((m) => c.methods.includes(m)) : methods;
    for (const [m, v] of Object.entries(t.winners ?? {})) {
      if (!held.includes(m)) errors.push(at(`winners.${m} não é uma modalidade desta categoria`));
      if (!isSec(v)) errors.push(at(`winners.${m} não é um número de segundos`));
    }
  }

  const entityIds = new Set(
    categories.flatMap((c) => (c.nominees ?? []).filter((n) => !n.textOnly).map((n) => n.id)),
  );
  for (const a of edition.extraAwards ?? []) {
    const at = (msg) => where(`prêmio extra "${a.name}": ${msg}`);
    if (!a.name) errors.push(at("nome ausente"));
    if (!entityIds.has(a.winner)) errors.push(at(`vencedor "${a.winner}" não é um indicado (com página) desta edição`));
    if (a.vodTimestamp !== undefined && (!edition.vod || !isSec(a.vodTimestamp)))
      errors.push(at("vodTimestamp inválido ou edition.vod ausente"));
  }
  for (const c of edition.textCategories ?? []) {
    const at = (msg) => where(`categoria só em texto "${c.id}": ${msg}`);
    if (!c.id || !slug.test(c.id)) errors.push(at("id ausente ou fora do formato slug"));
    if (categoryIds.has(c.id)) errors.push(at("id repete o de outra categoria"));
    categoryIds.add(c.id);
    if (!c.name || !Array.isArray(c.nominees) || c.nominees.length === 0) errors.push(at("nome ou indicados ausentes"));
    for (const [m, w] of Object.entries(c.winners ?? {})) {
      if (!methods.includes(m)) errors.push(at(`winners.${m} não é uma modalidade declarada`));
      if (w !== null && !c.nominees?.includes(w)) errors.push(at(`winners.${m} = "${w}" não está entre os indicados`));
    }
    const t = c.vodTimestamps;
    if (t && (!edition.vod || (t.nominees !== undefined && !isSec(t.nominees)) || Object.values(t.winners ?? {}).some((v) => !isSec(v))))
      errors.push(at("vodTimestamps inválido ou edition.vod ausente"));
  }

  console.log(`✓ ${file}: ${categories.length} categorias verificadas`);
}

// data/games.json: resumo, lojas e comentários de jogos que existem nas edições.
{
  const allGames = new Set();
  const vodYears = new Set();
  for (const file of files) {
    try {
      const { edition, categories } = JSON.parse(readFileSync(join(dataDir, file), "utf8"));
      if (edition?.vod) vodYears.add(edition.year);
      for (const c of categories ?? []) for (const n of c.nominees ?? []) if (!n.textOnly) allGames.add(n.id);
    } catch {
      /* já reportado acima */
    }
  }
  const genres = ["terror", "quebra-cabeca", "investigacao", "narrativa", "cooperativo", "acao", "rpg", "soulslike", "roguelike", "plataforma", "mundo-aberto", "comedia"];
  const stores = ["steam", "nintendo", "playstation", "epic", "rockstar", "redcandle"];
  const info = JSON.parse(readFileSync(join(dataDir, "games.json"), "utf8")).games ?? {};
  for (const [id, g] of Object.entries(info)) {
    const at = (msg) => `games.json "${id}": ${msg}`;
    if (!allGames.has(id)) errors.push(at("não é indicado em nenhuma edição"));
    if (g.synopsis !== undefined && !g.synopsis.trim()) errors.push(at("synopsis vazio"));
    if (g.synopsisSource && !/^https:\/\//.test(g.synopsisSource.url ?? "")) errors.push(at("synopsisSource sem url https"));
    for (const genre of g.genres ?? [])
      if (!genres.includes(genre)) errors.push(at(`gênero desconhecido "${genre}"`));
    for (const s of g.stores ?? []) {
      if (!stores.includes(s.store)) errors.push(at(`loja desconhecida "${s.store}"`));
      if (!/^https:\/\//.test(s.url ?? "")) errors.push(at(`url de loja inválida: ${s.url}`));
    }
    for (const c of g.cellbit ?? []) {
      if (!c.text) errors.push(at("comentário do Cellbit sem texto"));
      if (c.vodTimestamp !== undefined && (!vodYears.has(c.year) || !Number.isInteger(c.vodTimestamp)))
        errors.push(at(`comentário de ${c.year}: vodTimestamp inválido ou edição sem vod`));
    }
  }
  console.log(`✓ games.json: ${Object.keys(info).length} jogos verificados`);
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log("Dados válidos.");
