/** Utilitários para o vídeo da cerimônia (YouTube). */

/** Extrai o id de um link do YouTube (watch, youtu.be, embed ou live). */
export function youtubeId(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1) || undefined;
    if (!/(^|\.)youtube\.com$/.test(u.hostname)) return undefined;
    const v = u.searchParams.get("v");
    if (v) return v;
    const m = u.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]+)/);
    return m?.[1];
  } catch {
    return undefined;
  }
}

/** Link para abrir o vídeo no YouTube a partir de um momento (em segundos). */
export function vodLink(url: string, seconds?: number): string {
  const id = youtubeId(url);
  if (!id) return url;
  return `https://www.youtube.com/watch?v=${id}${seconds ? `&t=${seconds}s` : ""}`;
}

/** 3725 → "1:02:05"; 251 → "4:11". */
export function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}
