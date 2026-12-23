import "server-only";

// Conectores das fontes gratuitas. Todos devolvem ConteudoNovo[] no formato do banco.
export type ConteudoNovo = {
  idExterno: string;
  url: string;
  titulo: string;
  descricao?: string;
  tipo: "video" | "artigo" | "exercicio" | "curso" | "livro" | "paper" | "prova";
  idioma?: string;
  duracaoSeg?: number;
  autorId?: string;
  autorNome?: string;
  publicadoEm?: string;
  metricas?: Record<string, number>;
};
export type Consulta = { termos: string[]; excluir: string[]; idioma: "pt" | "en" };
export type Conector = {
  cotas: { balde: string; unidades: number; limite: number; fuso: string }[];
  /** Validade do cache da consulta, em dias. */
  validadeDias: number;
  papel: "explicacao" | "pratica" | "extra";
  chave?: "YOUTUBE_KEY" | "OPENALEX_KEY";
  buscar(c: Consulta): Promise<ConteudoNovo[]>;
};

const limparHtml = (s: string) =>
  s.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function pegarJson<T>(url: string): Promise<T> {
  const r = await fetch(url, {
    headers: { "User-Agent": process.env.USER_AGENT || "SaberFacil/1.0 (app de estudos)" },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  // Nunca inclui a URL no erro: ela leva a chave da API.
  if (!r.ok) throw new Error(`${new URL(url).hostname} respondeu ${r.status}`);
  return (await r.json()) as T;
}

const wikipedia: Conector = {
  cotas: [{ balde: "default", unidades: 1, limite: 5000, fuso: "UTC" }],
  validadeDias: 30,
  papel: "explicacao",
  async buscar(c) {
    // Só o termo principal e sem aspas: a Wikipédia acerta mais ("função matemática" > "Função (matemática)");
    // juntar sinônimos entre aspas trazia artigos que só citam a expressão.
    // Os termos excluídos valem só no título: o artigo certo pode citar "programação" no meio do texto.
    const srsearch = c.termos[0] + c.excluir.map((t) => ` -intitle:"${t}"`).join("");
    const p = new URLSearchParams({ action: "query", list: "search", format: "json", srlimit: "3", srsearch });
    const r = await pegarJson<{ query?: { search?: { pageid: number; title: string; snippet?: string }[] } }>(`https://pt.wikipedia.org/w/api.php?${p}`);
    return (r.query?.search ?? []).map((s) => ({
      idExterno: String(s.pageid),
      url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(s.title.replaceAll(" ", "_"))}`,
      titulo: s.title,
      descricao: limparHtml(s.snippet ?? ""),
      tipo: "artigo",
      idioma: "pt",
    }));
  },
};

const YT = "https://www.googleapis.com/youtube/v3";
const pareceTextoPt = (s: string) => /[ãõçáéíóúâêô]/i.test(s) || /\b(de|da|do|que|para|com|como|aula|exerc[ií]cio)\b/i.test(s);

export function duracaoIso(iso = ""): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
}

type VideoYt = {
  id: string;
  snippet: { title: string; description?: string; defaultAudioLanguage?: string; defaultLanguage?: string; channelId: string; channelTitle: string; publishedAt?: string };
  contentDetails?: { duration?: string };
  statistics?: { viewCount?: string; likeCount?: string };
};

const youtube: Conector = {
  cotas: [
    { balde: "search", unidades: 1, limite: 90, fuso: "America/Los_Angeles" },
    { balde: "default", unidades: 1, limite: 9000, fuso: "America/Los_Angeles" },
  ],
  validadeDias: 25,
  papel: "explicacao",
  chave: "YOUTUBE_KEY",
  async buscar(c) {
    const key = process.env.YOUTUBE_KEY!;
    const q = c.termos.map((t) => `"${t}"`).join("|") + c.excluir.map((t) => ` -${t}`).join("");
    const p = new URLSearchParams({
      part: "snippet", type: "video", q, maxResults: "50", relevanceLanguage: c.idioma, regionCode: "BR",
      videoEmbeddable: "true", safeSearch: "strict", key,
    });
    const busca = await pegarJson<{ items?: { id?: { videoId?: string } }[] }>(`${YT}/search?${p}`);
    const ids = (busca.items ?? []).flatMap((i) => i.id?.videoId ?? []);
    if (!ids.length) return [];
    const d = new URLSearchParams({ part: "snippet,contentDetails,statistics", id: ids.join(","), key });
    const det = await pegarJson<{ items?: VideoYt[] }>(`${YT}/videos?${d}`);
    return (det.items ?? [])
      .map((v): ConteudoNovo => ({
        idExterno: v.id,
        url: `https://www.youtube.com/watch?v=${v.id}`,
        titulo: v.snippet.title,
        descricao: v.snippet.description?.slice(0, 500),
        tipo: "video",
        idioma: (v.snippet.defaultAudioLanguage ?? v.snippet.defaultLanguage)?.slice(0, 2),
        duracaoSeg: duracaoIso(v.contentDetails?.duration),
        autorId: v.snippet.channelId,
        autorNome: v.snippet.channelTitle,
        publicadoEm: v.snippet.publishedAt?.slice(0, 10),
        metricas: { views: Number(v.statistics?.viewCount) || 0, likes: Number(v.statistics?.likeCount) || 0 },
      }))
      // Sem Shorts (< 3 min) nem lives (> 2 h); idioma vazio só passa se o título parecer português.
      .filter((v) => (v.duracaoSeg ?? 0) >= 180 && (v.duracaoSeg ?? 0) <= 7200)
      .filter((v) => (v.idioma ? v.idioma === c.idioma : c.idioma !== "pt" || pareceTextoPt(v.titulo)));
  },
};

type ObraOpenAlex = {
  id: string; display_name?: string; doi?: string; publication_year?: number; cited_by_count?: number; language?: string;
  primary_location?: { landing_page_url?: string }; authorships?: { author?: { display_name?: string } }[];
};

const openalex: Conector = {
  cotas: [{ balde: "usd", unidades: 0.001, limite: 0.9, fuso: "UTC" }],
  validadeDias: 30,
  papel: "extra",
  chave: "OPENALEX_KEY",
  async buscar(c) {
    const p = new URLSearchParams({
      search: c.termos.join(" OR "), filter: `language:${c.idioma},is_oa:true,type:article`,
      sort: "cited_by_count:desc", per_page: "25",
      select: "id,display_name,doi,publication_year,cited_by_count,language,primary_location,authorships",
      api_key: process.env.OPENALEX_KEY!,
    });
    const r = await pegarJson<{ results?: ObraOpenAlex[] }>(`https://api.openalex.org/works?${p}`);
    return (r.results ?? []).map((w) => ({
      idExterno: w.id.split("/").pop()!,
      url: w.primary_location?.landing_page_url ?? w.doi ?? w.id,
      titulo: w.display_name ?? "(sem título)",
      tipo: "paper",
      idioma: w.language,
      autorNome: w.authorships?.[0]?.author?.display_name,
      publicadoEm: w.publication_year ? `${w.publication_year}-01-01` : undefined,
      metricas: { citacoes: w.cited_by_count ?? 0 },
    }));
  },
};

const openlibrary: Conector = {
  cotas: [{ balde: "default", unidades: 1, limite: 5000, fuso: "UTC" }],
  validadeDias: 90,
  papel: "extra",
  async buscar(c) {
    const p = new URLSearchParams({
      q: c.termos[0], language: c.idioma === "pt" ? "por" : "eng", limit: "20", fields: "key,title,author_name,first_publish_year",
    });
    const r = await pegarJson<{ docs?: { key: string; title: string; author_name?: string[]; first_publish_year?: number }[] }>(`https://openlibrary.org/search.json?${p}`);
    return (r.docs ?? []).map((d) => ({
      idExterno: d.key,
      url: `https://openlibrary.org${d.key}`,
      titulo: d.title,
      tipo: "livro",
      idioma: c.idioma,
      autorNome: d.author_name?.[0],
      publicadoEm: d.first_publish_year ? `${String(d.first_publish_year).padStart(4, "0")}-01-01` : undefined,
    }));
  },
};

export const CONECTORES: Record<string, Conector> = { wikipedia, youtube, openalex, openlibrary };
