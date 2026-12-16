# Cellbit Awards — Arquivo da premiação

Enciclopédia interativa do **Cellbit Awards**, premiação de jogos apresentada por Cellbit. Ela reúne as categorias, os indicados, os vencedores (Votação do Chat e Escolha do Cellbit) e estatísticas de cada edição. A primeira versão cobre a edição **2026**, e a estrutura já está pronta para receber as próximas edições e as anteriores.

Feito com **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4** e **Lucide Icons**. Todas as páginas são geradas estaticamente a partir de JSON local: não há banco de dados nem backend.

## Requisitos

- Node.js 20.9 ou superior
- npm

## Instalação e desenvolvimento

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script                 | O que faz                                                            |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                                          |
| `npm run validate`     | Valida os JSON em `data/` (roda automaticamente antes do build)      |
| `npm run build`        | Valida os dados e gera o build de produção (todas as páginas estáticas) |
| `npm start`            | Serve o build de produção                                            |
| `npm run lint`         | ESLint                                                               |
| `npm run check:links`  | Percorre o site e verifica links internos e respostas 404            |

Para testar os links depois de um build:

```bash
npm run build
npm start
npm run check:links                              # usa http://localhost:3000
npm run check:links -- https://seu-site.vercel.app
```

## Rotas

O site é um arquivo geral do Cellbit Awards que pode ser filtrado por edição. Cada seção existe em duas versões: a geral, com todas as edições, e a de uma edição. O seletor de edição no topo alterna entre elas e mantém a seção em que a pessoa está.

| Rota                                   | Conteúdo                                                           |
| -------------------------------------- | ------------------------------------------------------------------ |
| `/`                                    | Página inicial: abertura, edições (a mais recente em destaque), atalhos e recordes gerais |
| `/categories`, `/results`, `/stats`    | Versões gerais: categorias, vencedores e estatísticas de todas as edições |
| `/games`, `/characters`                | Índices gerais de jogos e personagens                              |
| `/games/[slug]`, `/characters/[slug]`  | Página de cada jogo ou personagem, com as indicações de todas as edições |
| `/editions/[ano]`                      | Página da edição: destaque, categorias, vencedores e números       |
| `/editions/[ano]/categories`           | Categorias da edição com os indicados                              |
| `/editions/[ano]/categories/[slug]`    | Página da categoria (ex.: `/editions/2026/categories/terror`)      |
| `/editions/[ano]/results`              | Vencedores e estatísticas da edição                                |
| `/editions/[ano]/games`, `/editions/[ano]/characters` | Jogos e personagens indicados na edição             |
| `/editions/[ano]/stats`                | Estatísticas completas da edição                                   |
| `/search?q=`                           | Pesquisa completa (também em <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> ou <kbd>/</kbd> em qualquer página) |

Slugs e anos que não existem retornam 404 (`dynamicParams = false`). Endereços antigos são redirecionados em `next.config.ts`: `/editions` vai para `/`, e `/categories/[slug]` vai para a categoria de 2026.

Nas páginas que não pertencem a uma edição (um jogo, um personagem, a pesquisa), o seletor mostra a última edição escolhida, guardada no navegador.

## Estrutura

```
data/
  awards-2026.json      ← fonte oficial dos dados (não é alterada pelo código)
  editions.ts           ← registro das edições + metadados editoriais
scripts/
  validate-data.mjs     ← validação dos JSON (roda no prebuild)
  check-links.mjs       ← verificador de links internos
src/
  app/                  ← rotas (App Router), metadata, sitemap, robots, 404, loading
  components/
    awards/             ← insígnias, cards de categoria, rankings, tabelas
    layout/             ← cabeçalho, rodapé, logo
    search/             ← diálogo de pesquisa (Ctrl+K) e página de pesquisa
    ui/                 ← peças genéricas (Container, Cover, StatCard…)
    views/              ← páginas compostas reutilizadas entre rotas
  lib/
    types.ts            ← tipos dos dados brutos e do modelo normalizado
    awards.ts           ← leitura e normalização dos dados, consultas
    stats.ts            ← estatísticas calculadas
    search.ts           ← busca no cliente / search-index.ts gera o índice
```

## Dados

### Formato

```jsonc
{
  "edition": {
    "name": "Cellbit Awards",
    "year": 2026,
    "description": "…",
    "totalCategories": 10,          // opcional, validado
    "nomineesPerCategory": 5,       // opcional, validado
    "votingMethods": [{ "id": "chat", "name": "…", "description": "…" }]
  },
  "categories": [
    {
      "id": "terror",
      "name": "Terror",
      "nominees": [{ "id": "mole", "name": "Mole", "image": "/images/games/mole.jpg" }],
      "winners": { "chat": "re-requiem", "cellbit": "mole" }
    }
  ]
}
```

Regras de interpretação:

- Os vencedores vêm **apenas** de `winners`. Cada valor é o `id` de um indicado da própria categoria.
- `null` em `winners` quer dizer **resultado ainda não registrado**, e não que a categoria ficou sem prêmio. O site mostra "não registrado" e deixa esses casos fora das contas de vitórias e das decisões divididas.
- Quando um mesmo indicado vence todas as modalidades, ele recebe a insígnia dourada **Chat + Cellbit**.
- Um mesmo `id` em várias categorias (ou edições) é tratado como o mesmo jogo, e as indicações são somadas.
- Todas as estatísticas são calculadas a partir dos dados. Nenhum número é escrito à mão.

Campos opcionais da categoria:

```json
{
  "id": "design-de-som",
  "methods": ["cellbit"],
  "winners": { "cellbit": "amnesia-the-bunker" },
  "note": "Texto exibido na página da categoria."
}
```

- `methods` lista as modalidades que **aconteceram** na categoria. Sem o campo, valem todas as de `edition.votingMethods`. Use quando uma modalidade não existiu (ex.: em 2023, algumas categorias não tiveram votação do chat). Nesse caso, `winners` só tem as modalidades de `methods`.
- A diferença para `null`: `null` é um resultado que existiu e ainda não foi registrado. Uma modalidade fora de `methods` simplesmente não aconteceu. O site mostra "sem votação", não conta como pendente e não entra em vitórias duplas nem decisões divididas.
- `note` é uma observação editorial (curiosidades, contexto) mostrada abaixo dos vencedores.

### O que não é jogo (opcional)

O arquivo registra jogos. O que concorreu mas não é jogo fica só em texto:

```json
"edition": {
  "extraAwards": [{ "name": "Narrativa", "winner": "outer-wilds", "vodTimestamp": 1587 }],
  "textCategories": [{
    "id": "pior-meme", "name": "Pior Meme",
    "nominees": ["Caneta Azul", "…"],
    "winners": { "chat": "Caneta Azul", "cellbit": "Caneta Azul" }
  }]
},
"categories": [{ "nominees": [{ "id": "tentar-abrir-cod", "name": "Tentar Abrir COD", "textOnly": true }] }]
```

- `textOnly: true` num indicado: aparece na categoria só pelo nome, sem página, e fica fora das listas de jogos e das estatísticas (ex.: piadas em Enigma do Ano 2019).
- `textCategories`: categorias inteiras que não são de jogos (ex.: memes em 2019). Aparecem só na página da edição e não contam em `totalCategories`.
- `extraAwards`: prêmios citados fora da cerimônia, como as faixas "X também venceu na categoria Y" de 2019. O vencedor é o id de um indicado da edição. Aparecem na página da edição ("Outros prêmios") e na página do jogo.

### Vídeo da cerimônia (opcional)

Cada edição pode registrar o vídeo oficial e os momentos de cada categoria, para criar links com tempo marcado:

```json
"edition": {
  "vod": { "url": "https://www.youtube.com/watch?v=…", "title": "…", "channel": "Cellbit Lives", "date": "2025-12-11" }
},
"categories": [{
  "vodTimestamps": { "nominees": 251, "winners": { "chat": 430, "cellbit": 456 } }
}]
```

- Os tempos são em **segundos** desde o início do vídeo.
- `nominees` marca a apresentação dos indicados, e `winners` marca o anúncio de cada vencedor, por modalidade de votação.
- `npm run validate` confere os tempos e se `edition.vod` existe.
- `end` (opcional, em segundos) marca onde a premiação termina, quando o vídeo continua com outro conteúdo. O player incorporado para nesse ponto.
- O `url` pode ser do YouTube ou de um VOD da Twitch (`https://www.twitch.tv/videos/…`). Nos dois casos o player embutido só carrega ao clicar, e os momentos abrem no tempo certo.
- `subscribersOnly: true` (opcional) marca um VOD exclusivo para inscritos, como o de 2020 na Twitch. O site mostra um aviso no player, no rodapé e nos links "Na cerimônia". Quem não é inscrito, ou usa um navegador que bloqueia cookies de terceiros, pode não conseguir assistir pelo player embutido, só pelo link.
- `note` (opcional) é um aviso sobre o vídeo, mostrado junto do player e dos links "Na cerimônia". Ex.: em 2023 o áudio está ~1 min adiantado em relação à imagem, e os tempos seguem a imagem.
- **Onde aparece:** a página da edição mostra o vídeo (o player do YouTube só carrega ao clicar na miniatura) e a lista de momentos, que pula o player para cada um. Cada página de categoria tem links "Na cerimônia" que abrem o YouTube no momento certo.

### Imagens (capas dos jogos)

As capas ficam em `public/images/games/` e são baixadas pelo script `npm run covers`, que usa o **[SteamGridDB](https://www.steamgriddb.com)** no formato 600×900.

- `data/media/sources.json` diz como cada jogo é identificado:
  - `steamAppId`: ID oficial da Steam (identificação exata).
  - `sgdbGameId`: ID exato do jogo no SteamGridDB, para jogos fora da Steam.
  - `search`: nome exato no SteamGridDB, para jogos fora da Steam.
  - `skip`: o jogo fica sem capa.
  - `gridId` (opcional): força uma capa específica do SteamGridDB.
  - `note`: registra decisões que valem revisar.
- `data/media/covers.json` registra o arquivo, a fonte e o autor de cada capa. Esse crédito aparece na página do jogo.
- Quando o SteamGridDB não tem capa, o script usa a arte vertical oficial da Steam, se existir.
- `data/media/manual.json` lista as imagens adicionadas à mão: personagens e jogos sem capa em bases públicas, como Tenebrae Lux. Os arquivos ficam em `public/images/characters/` e `public/images/games/`, de preferência em WebP 600×900 (2:3). O script `npm run covers` não mexe nesse arquivo.
- A ordem de prioridade é:
  1. o campo `"image"` no JSON da edição;
  2. o `manual.json`;
  3. o `covers.json`.
- Quem não tem nenhuma imagem continua com a capa tipográfica (as iniciais). O site nunca mostra imagem genérica.

Configuração (uma vez):

1. Crie uma chave gratuita em <https://www.steamgriddb.com/profile/preferences/api>.
2. Salve a chave em `.env.local` (esse arquivo não vai para o git):

   ```
   STEAMGRIDDB_API_KEY=sua-chave
   ```

Uso:

```bash
npm run covers               # baixa só as capas que ainda faltam
npm run covers -- big-walk   # (re)baixa jogos específicos
npm run covers -- --refresh  # escolhe e baixa todas de novo
```

As imagens baixadas e o `covers.json` devem ser versionados. Assim o build e o deploy não dependem da API.

### Categorias de personagens

O JSON não diz se um indicado é jogo ou personagem. Por isso, as categorias cujos indicados são personagens ficam listadas em `data/editions.ts` (`characterCategoryIds`). Na edição 2026, é só `melhor-personagem`. Os personagens têm páginas em `/characters/[slug]`.

## Identidade visual

A identidade visual segue a arte do Cellbit Awards:

- **Paleta:** tons escuros de marrom e âmbar, com o dourado como destaque. Os tokens ficam em `src/app/globals.css`.
- **Tipografia:** Barlow Condensed nos títulos, em caixa alta; Geist no texto; Geist Mono nos rótulos.
- **Símbolo:** o "C" do Cellbit Awards, vetorizado a partir do logo oficial. O contorno fica em `src/components/layout/brand-path.ts` e é usado em `BrandMark.tsx`, no favicon (`src/app/icon.svg`) e na abertura da página inicial.
- **Imagens da marca:** ficam em `public/images/brand/`. A arte completa (`key-art.webp`) também gera a imagem de compartilhamento, `src/app/opengraph-image.jpg`.

## Adicionando uma nova edição

1. Crie `data/awards-AAAA.json` no mesmo formato.
2. Registre a edição em `data/editions.ts`:

   ```ts
   import awards2027 from "./awards-2027.json";

   export const editionSources: EditionSource[] = [
     { data: awards2027 as RawEdition, featuredCategoryId: "jogo-do-ano", characterCategoryIds: ["melhor-personagem"] },
     { data: awards2026 as RawEdition, featuredCategoryId: "jogo-do-ano", characterCategoryIds: ["melhor-personagem"] },
   ];
   ```

3. Rode `npm run validate` e `npm run build`.

O resultado:

- A edição ganha suas páginas em `/editions/[ano]/...` e entra no seletor de edição do topo.
- A mais recente aparece em destaque na página inicial.
- As versões gerais (`/categories`, `/results`, `/stats`...) passam a incluí-la.
- As páginas de jogos e personagens juntam as indicações de todas as edições, agrupadas por ano.
- A pesquisa, o sitemap e o arquivo de edições se atualizam sozinhos.

## Deploy na Vercel

O projeto já está pronto para a Vercel e não precisa de configuração extra.

1. Envie o repositório para o GitHub, GitLab ou Bitbucket.
2. Na Vercel, clique em **Add New → Project** e importe o repositório. O framework **Next.js** é detectado automaticamente.
3. (Opcional) Em **Settings → Environment Variables**, defina `NEXT_PUBLIC_SITE_URL` com o domínio final (ex.: `https://cellbitawards.com.br`). Essa variável define as URLs canônicas, o sitemap e o `robots.txt`. Sem ela, o site usa o domínio de produção que a Vercel informa.
4. Clique em **Deploy**.

Pela linha de comando:

```bash
npm i -g vercel
vercel          # preview
vercel --prod   # produção
```

O build roda `npm run validate` antes. Se algum JSON estiver inconsistente (vencedor que não está entre os indicados, id duplicado etc.), o deploy falha com uma mensagem que aponta o problema.
