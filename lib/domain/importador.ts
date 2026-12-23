import { dominioDe, idYoutube } from "@/lib/domain/urls";

export type TipoLink = "video" | "artigo" | "exercicio" | "curso" | "livro";
export type LinkImportado = { titulo: string; url: string; tipo: TipoLink };
export type TopicoImportado = { titulo: string; perguntas: string[]; links: LinkImportado[]; questoes: string[]; semLink: string[] };
export type ModuloImportado = { titulo: string; topicos: TopicoImportado[] };
export type TrilhaImportada = { titulo: string; modulos: ModuloImportado[] };

export const LIMITES = { texto: 200_000, modulos: 40, topicos: 200, links: 300, linha: 2_500 } as const;

export const PROMPT_MODELO = `Monte uma trilha de estudos sobre [ASSUNTO] para [OBJETIVO E NÍVEL].
Responda só com a trilha, exatamente neste formato em Markdown:

# Nome da trilha
## Nome do módulo
### Nome do tópico
- Pergunta-guia: uma pergunta que o aluno deve saber responder ao final
- [Vídeo] Título do vídeo | https://endereço-real
- [Artigo] Título da página | https://endereço-real
- [Exercício] Título da lista | https://endereço-real

Regras: do básico ao avançado; 3 perguntas-guia por tópico; use só links que você tem certeza de que existem e, na dúvida, deixe sem link.`;

const RE_URL = /(?<![a-z0-9.-])(https?:\/\/[^\s)<>\]"']+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|br|edu|gov|io|pt|tv|be|info)(?:\/[^\s)<>\]"']*)?)/i;

const limpar = (s: string) => s.replace(/\*\*|__|`/g, "").replace(/\s+/g, " ").replace(/^[\s:|–—·-]+|[\s:|–—·-]+$/g, "").trim();
const semRotulo = (s: string) => limpar(s.replace(/^(trilha(?: de estudos?)?|m[óo]dulo\s*\d*|unidade\s*\d*|t[óo]pico\s*[\d.]*|semana\s*\d+)\s*[:·–—.-]\s*/i, "").replace(/^\d+(?:\.\d+)*[.)]\s+/, ""));

function endereco(bruto: string): string | null {
  if (bruto.length > 2_000) return null;
  if (bruto.includes("...") || bruto.includes("…")) return null; // endereço cortado pelo chatbot
  const s = bruto.replace(/[.,;:]+$/, "");
  try {
    const u = new URL(/^https?:/i.test(s) ? s : `https://${s}`);
    return u.hostname.includes(".") ? u.toString() : null;
  } catch {
    return null;
  }
}

export function tipoDoLink(rotulo: string, url: string): TipoLink {
  const r = rotulo.toLowerCase();
  if (/v[íi]deo|aula/.test(r) || idYoutube(url) || /vimeo\.com/.test(dominioDe(url))) return "video";
  if (/exerc|quest|lista|prova|simulado/.test(r)) return "exercicio";
  if (/curso/.test(r)) return "curso";
  if (/livro/.test(r)) return "livro";
  return "artigo";
}

/** Lê o formato do app e variações comuns de chatbot (rótulos, links na linha de baixo, níveis de título diferentes). Não usa IA. */
export function lerMarkdown(texto: string): TrilhaImportada {
  const linhas = texto.slice(0, LIMITES.texto).replace(/\r/g, "").split("\n").map((l) => l.slice(0, LIMITES.linha));
  const niveis = linhas.map((l) => l.match(/^\s{0,3}(#{1,6})\s+\S/)?.[1].length ?? 0);
  const usados = [...new Set(niveis.filter(Boolean))].sort();
  // Um título único no nível mais alto é o nome da trilha.
  const topo = usados[0];
  const temNome = topo !== undefined && niveis.filter((n) => n === topo).length === 1 && usados.length > 1;
  const nivelModulo = temNome ? usados[1] : topo;

  const trilha: TrilhaImportada = { titulo: "", modulos: [] };
  let modulo: ModuloImportado | null = null;
  let topico: TopicoImportado | null = null;
  let pendente = "";
  const novoTopico = (titulo: string): TopicoImportado => {
    modulo ??= abrirModulo("Módulo 1");
    const t: TopicoImportado = { titulo, perguntas: [], links: [], questoes: [], semLink: [] };
    modulo.topicos.push(t);
    return t;
  };
  function abrirModulo(titulo: string): ModuloImportado {
    const m: ModuloImportado = { titulo, topicos: [] };
    trilha.modulos.push(m);
    return m;
  }
  const guardarPendente = () => {
    if (pendente && topico) topico.semLink.push(pendente);
    pendente = "";
  };

  linhas.forEach((linha, i) => {
    const n = niveis[i];
    if (n) {
      guardarPendente();
      const titulo = semRotulo(linha.replace(/^\s*#+\s+/, ""));
      if (temNome && n === topo) trilha.titulo = titulo;
      else if (n === nivelModulo) { modulo = abrirModulo(titulo); topico = null; }
      else topico = novoTopico(titulo);
      return;
    }
    const ehItem = /^\s*(?:[-*•+]|\d+[.)])\s+/.test(linha);
    const conteudo = linha.replace(/^\s*(?:[-*•+]|\d+[.)])\s+/, "").trim();
    if (!conteudo || !modulo) return;
    if (/^\.{3}$|^…$/.test(conteudo)) return;

    const guia = conteudo.replace(/\*\*/g, "").match(/^perguntas?-?\s?guias?\s*:\s*(.+)$/i);
    if (guia) { (topico ??= novoTopico(modulo.titulo)).perguntas.push(limpar(guia[1])); return; }
    const questao = conteudo.replace(/\*\*/g, "").match(/^\[?quest[ãa]o\s*\d*\]?\s*[:.–-]\s*(.+)$/i);
    if (questao && !/https?:/.test(conteudo)) { (topico ??= novoTopico(modulo.titulo)).questoes.push(limpar(questao[1])); return; }

    const md = conteudo.match(/\[([^\]]+)\]\(([^)\s]+)\)/);
    const achada = md ? md[2] : conteudo.match(RE_URL)?.[0];
    const url = achada ? endereco(achada) : null;
    if (achada) {
      topico ??= novoTopico(modulo.titulo);
      const rotulo = conteudo.match(/^\[([^\]]+)\](?!\()/)?.[1] ?? "";
      const nome = md ? md[1] : limpar(conteudo.replace(achada, "").replace(/^\[[^\]]+\]/, ""));
      const titulo = nome || pendente || dominioDe(url ?? "");
      if (url) topico.links.push({ titulo, url, tipo: tipoDoLink(`${rotulo} ${titulo}`, url) });
      else topico.semLink.push(titulo);
      if (!nome) pendente = ""; else if (!ehItem) guardarPendente();
      return;
    }
    if (ehItem) {
      guardarPendente();
      topico ??= novoTopico(modulo.titulo);
      pendente = limpar(conteudo.replace(/^\[[^\]]+\]/, ""));
    }
  });
  guardarPendente();
  return podar(trilha);
}

function podar(t: TrilhaImportada): TrilhaImportada {
  let topicos = 0;
  let links = 0;
  const modulos = t.modulos.slice(0, LIMITES.modulos).map((m) => ({
    titulo: m.titulo.slice(0, 160) || "Módulo",
    topicos: m.topicos.filter(() => ++topicos <= LIMITES.topicos).map((tp) => ({
      titulo: tp.titulo.slice(0, 160) || "Tópico",
      perguntas: tp.perguntas.slice(0, 10).map((p) => p.slice(0, 300)),
      links: tp.links.filter(() => ++links <= LIMITES.links).map((l) => ({ ...l, titulo: l.titulo.slice(0, 300) })),
      questoes: tp.questoes.slice(0, 40).map((q) => q.slice(0, 2000)),
      semLink: tp.semLink.slice(0, 40).map((s) => s.slice(0, 300)),
    })),
  })).filter((m) => m.topicos.length > 0);
  return { titulo: t.titulo.slice(0, 120), modulos };
}

/** JSON exportado pelo próprio app. */
export function lerJson(texto: string): TrilhaImportada | null {
  let j: unknown;
  try { j = JSON.parse(texto); } catch { return null; }
  const o = j as { titulo?: unknown; modulos?: unknown };
  if (!o || typeof o !== "object" || !Array.isArray(o.modulos)) return null;
  const txt = (v: unknown) => (typeof v === "string" ? v : "");
  const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
  return podar({
    titulo: txt(o.titulo),
    modulos: o.modulos.map((m: Record<string, unknown>) => ({
      titulo: txt(m?.titulo),
      topicos: lista(m?.topicos).map((tp) => {
        const t = tp as Record<string, unknown>;
        return {
          titulo: txt(t?.titulo),
          perguntas: lista(t?.perguntas).map(txt).filter(Boolean),
          questoes: lista(t?.questoes).map(txt).filter(Boolean),
          semLink: lista(t?.semLink).map(txt).filter(Boolean),
          links: lista(t?.links).flatMap((l) => {
            const x = l as Record<string, unknown>;
            const url = endereco(txt(x?.url));
            return url ? [{ titulo: txt(x?.titulo) || dominioDe(url), url, tipo: tipoDoLink(txt(x?.tipo), url) }] : [];
          }),
        };
      }),
    })),
  });
}

export const lerTrilha = (texto: string) => lerJson(texto) ?? lerMarkdown(texto);

export function contar(t: TrilhaImportada) {
  const topicos = t.modulos.flatMap((m) => m.topicos);
  return {
    modulos: t.modulos.length,
    topicos: topicos.length,
    links: topicos.reduce((n, x) => n + x.links.length, 0),
    questoes: topicos.reduce((n, x) => n + x.questoes.length, 0),
  };
}
