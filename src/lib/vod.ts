/** Utilitários para o vídeo da cerimônia (YouTube ou Twitch). */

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

/** Extrai o id de um VOD da Twitch (twitch.tv/videos/123456). */
export function twitchVideoId(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (!/(^|\.)twitch\.tv$/.test(u.hostname)) return undefined;
    return u.pathname.match(/^\/videos\/(\d+)/)?.[1];
  } catch {
    return undefined;
  }
}

/** 3725 → "1h02m05s" (formato de tempo da Twitch). */
export function twitchTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h${String(m).padStart(2, "0")}m${String(s).padStart(2, "0")}s`;
}

/** Link para abrir o vídeo (YouTube ou Twitch) a partir de um momento (em segundos). */
export function vodLink(url: string, seconds?: number): string {
  const yt = youtubeId(url);
  if (yt) return `https://www.youtube.com/watch?v=${yt}${seconds ? `&t=${seconds}s` : ""}`;
  const tw = twitchVideoId(url);
  if (tw) return `https://www.twitch.tv/videos/${tw}${seconds ? `?t=${twitchTime(seconds)}` : ""}`;
  return url;
}

/** 3725 → "1:02:05"; 251 → "4:11". */
export function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}
