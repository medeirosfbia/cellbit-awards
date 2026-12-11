#!/usr/bin/env node
/**
 * Baixa as capas dos jogos para public/images/games e registra a origem de
 * cada uma em data/media/covers.json.
 *
 * Fonte das capas: SteamGridDB (https://www.steamgriddb.com), formato 600×900.
 * Identificação dos jogos: data/media/sources.json
 *   - { "steamAppId": 123 }  → jogo localizado pelo ID oficial da Steam (sem ambiguidade)
 *   - { "sgdbGameId": 123 }  → jogo fora da Steam, pelo ID exato no SteamGridDB
 *   - { "search": "Nome" }   → jogo fora da Steam, buscado pelo nome exato no SteamGridDB
 *   - { "skip": "motivo" }   → sem capa (o site usa a capa tipográfica)
 *   - { "gridId": 123 }      → opcional: força uma capa específica do SteamGridDB
 *   - { "prefer": "steam" }  → opcional: usa primeiro a arte oficial da Steam
 * Se o SteamGridDB não tiver capa, usa a arte vertical oficial da Steam (API da loja).
 *
 * Requer a chave em .env.local:  STEAMGRIDDB_API_KEY=...
 * (crie em https://www.steamgriddb.com/profile/preferences/api)
 *
 * Uso:
 *   npm run covers               # baixa apenas as capas que ainda não existem
 *   npm run covers -- --refresh  # escolhe e baixa tudo de novo
 *   npm run covers -- big-walk   # apenas os ids informados
 */
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcesPath = join(root, "data/media/sources.json");
const coversPath = join(root, "data/media/covers.json");
const outDir = join(root, "public/images/games");

if (existsSync(join(root, ".env.local"))) process.loadEnvFile(join(root, ".env.local"));
const apiKey = process.env.STEAMGRIDDB_API_KEY;
if (!apiKey) {
  console.error("✗ Defina STEAMGRIDDB_API_KEY em .env.local (veja o README).");
  process.exit(1);
}

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const only = new Set(args.filter((a) => !a.startsWith("--")));

const sources = JSON.parse(readFileSync(sourcesPath, "utf8"));
const covers = existsSync(coversPath) ? JSON.parse(readFileSync(coversPath, "utf8")) : {};
mkdirSync(outDir, { recursive: true });

const API = "https://www.steamgriddb.com/api/v2";
async function sgdb(path) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${apiKey}` } });
  if (res.status === 401) throw new Error("chave do SteamGridDB inválida (401)");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`SteamGridDB ${res.status} em ${path}`);
  const json = await res.json();
  return json.success ? json.data : null;
}


async function resolveGame(source) {
  if (source.sgdbGameId) return sgdb(`/games/id/${source.sgdbGameId}`);
  if (source.steamAppId) return sgdb(`/games/steam/${source.steamAppId}`);
  if (source.search) {
    const results = await sgdb(`/search/autocomplete/${encodeURIComponent(source.search)}`);
    const exact = results?.find((g) => g.name.toLowerCase() === source.search.toLowerCase());
    return exact ?? null; // só aceita correspondência exata de nome, para não errar o jogo
  }
  return null;
}

async function pickGrid(game, source) {
  if (source.gridId) return sgdb(`/grids/${source.gridId}`);
  const grids = await sgdb(
    `/grids/game/${game.id}?dimensions=600x900&types=static&nsfw=false&humor=false&epilepsy=false`,
  );
  if (!grids?.length) return null;
  // Mais votada pela comunidade; em empate, em inglês e, depois, a mais antiga.
  const en = (g) => (g.language === "en" ? 0 : 1);
  return [...grids].sort((a, b) => b.score - a.score || en(a) - en(b) || a.id - b.id)[0];
}

/** Arte vertical oficial da Steam (600×900), via API pública da loja. */
async function steamVerticalArt(appId) {
  const input = {
    ids: [{ appid: appId }],
    context: { language: "english", country_code: "US" },
    data_request: { include_assets: true },
  };
  const res = await fetch(
    `https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(JSON.stringify(input))}`,
  );
  if (!res.ok) return null;
  const assets = (await res.json()).response?.store_items?.[0]?.assets;
  const file =
    assets?.library_600x900_2x ?? assets?.library_capsule_2x ?? assets?.library_600x900 ?? assets?.library_capsule;
  if (!file || !assets.asset_url_format) return null;
  return `https://shared.akamai.steamstatic.com/store_item_assets/${assets.asset_url_format.replace("${FILENAME}", file)}`;
}

/** Baixa a imagem e salva como WebP 600×900 (proporção 2:3), mais leve que o PNG original. */
async function download(url, id) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  const file = `${id}.webp`;
  await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(600, 900, { fit: "cover", position: "attention" })
    .webp({ quality: 82 })
    .toFile(join(outDir, file));
  return file;
}

let ok = 0;
let skipped = 0;
const problems = [];

for (const [id, source] of Object.entries(sources)) {
  if (only.size && !only.has(id)) continue;
  if (source.skip) {
    skipped++;
    continue;
  }
  const current = covers[id];
  if (!refresh && current && existsSync(join(outDir, current.file))) {
    ok++;
    continue;
  }
  try {
    let entry = null;
    const fromSteam = async () => {
      const url = source.steamAppId && (await steamVerticalArt(source.steamAppId));
      return url
        ? {
            file: await download(url, id),
            source: "Steam",
            sourceUrl: `https://store.steampowered.com/app/${source.steamAppId}`,
            author: null,
            game: source.match ?? null,
          }
        : null;
    };
    const fromSgdb = async () => {
      const game = await resolveGame(source);
      const grid = game && (await pickGrid(game, source));
      return grid
        ? {
            file: await download(grid.url, id),
            source: "SteamGridDB",
            sourceUrl: `https://www.steamgriddb.com/grid/${grid.id}`,
            author: grid.author?.name ?? null,
            game: game.name,
          }
        : null;
    };
    // Padrão: SteamGridDB e, se faltar, Steam. Com "prefer": "steam", a ordem se inverte.
    const order = source.prefer === "steam" && !source.gridId ? [fromSteam, fromSgdb] : [fromSgdb, fromSteam];
    for (const attempt of order) {
      entry = await attempt();
      if (entry) break;
    }
    if (!entry) {
      problems.push(`${id}: nenhuma capa encontrada`);
      continue;
    }
    if (current && current.file !== entry.file && existsSync(join(outDir, current.file)))
      unlinkSync(join(outDir, current.file));
    covers[id] = entry;
    ok++;
    console.log(`✓ ${id} ← ${entry.source}${entry.author ? ` (${entry.author})` : ""}`);
  } catch (e) {
    problems.push(`${id}: ${e.message}`);
  }
}

const sorted = Object.fromEntries(Object.keys(covers).sort().map((k) => [k, covers[k]]));
writeFileSync(coversPath, `${JSON.stringify(sorted, null, 2)}\n`);

console.log(`\n${ok} capas prontas, ${skipped} sem capa por decisão (skip).`);
for (const p of problems) console.warn(`⚠ ${p}`);
