/** Forma única de um endereço, para o mesmo link não entrar duas vezes na biblioteca. */
export function normalizarUrl(u: string): string {
  try {
    const url = new URL(u);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube.com/watch?v=${url.pathname.slice(1)}`;
    if ((host === "youtube.com" || host === "m.youtube.com") && url.searchParams.get("v")) {
      return `https://www.youtube.com/watch?v=${url.searchParams.get("v")}`;
    }
    for (const k of [...url.searchParams.keys()]) if (k.startsWith("utm_")) url.searchParams.delete(k);
    const qs = url.searchParams.toString();
    return `https://${host}${url.pathname.replace(/\/+$/, "")}${qs ? `?${qs}` : ""}`;
  } catch {
    return u;
  }
}

export function idYoutube(u: string): string | null {
  const m = normalizarUrl(u).match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{6,20})$/);
  return m ? m[1] : null;
}

export function dominioDe(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
