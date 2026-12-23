import "server-only";

import { lookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

/**
 * Busca endereços trazidos por alunos. O app roda na rede de casa, então nenhum pedido pode
 * chegar a endereços internos: o IP é conferido na resolução de DNS usada pela própria conexão
 * (sem janela para trocar o DNS depois da checagem) e cada redirecionamento passa pelas mesmas regras.
 */
const bloqueados = new BlockList();
for (const [rede, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) bloqueados.addSubnet(rede, bits, "ipv4");

export function ipPublico(ip: string): boolean {
  const familia = isIP(ip);
  if (familia === 4) return !bloqueados.check(ip, "ipv4");
  if (familia !== 6) return false;
  // IPv6: só o espaço global 2000::/3, sem os prefixos que embutem IPv4 (6to4, Teredo) nem documentação.
  const n = ip.toLowerCase();
  const primeiro = parseInt(n.split(":")[0] || "0", 16);
  return primeiro >= 0x2000 && primeiro <= 0x3fff && primeiro !== 0x2002 && !/^2001:(0{0,4}:|db8:)/.test(n);
}

const lookupPublico: LookupFunction = (host, opcoes, cb) => {
  lookup(host, { ...opcoes, all: true }, (erro, enderecos) => {
    if (erro) return cb(erro, "", 0);
    if (!enderecos.length || enderecos.some((e) => !ipPublico(e.address))) {
      return cb(Object.assign(new Error("endereço interno bloqueado"), { code: "EBLOQUEADO" }), "", 0);
    }
    if (opcoes.all) return (cb as unknown as (e: null, a: typeof enderecos) => void)(null, enderecos);
    cb(null, enderecos[0].address, enderecos[0].family);
  });
};

export type Resposta = { status: number; url: string; corpo: Buffer; tipo: string };

export function urlPermitida(texto: string): URL | null {
  let u: URL;
  try { u = new URL(texto); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password || (u.port && u.port !== "80" && u.port !== "443")) return null;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !ipPublico(host)) return null;
  return u;
}

function umPedido(u: URL, metodo: string, maxBytes: number, ms: number) {
  return new Promise<{ status: number; destino?: string; corpo: Buffer; tipo: string }>((ok, falha) => {
    const lib = u.protocol === "https:" ? https : http;
    const req = lib.request(u, {
      method: metodo,
      lookup: lookupPublico,
      signal: AbortSignal.timeout(ms),
      headers: { "User-Agent": process.env.USER_AGENT || "Mozilla/5.0 (compatible; SaberFacil/1.0)", Accept: "*/*", "Accept-Encoding": "identity" },
    }, (r) => {
      const partes: Buffer[] = [];
      let total = 0;
      const fim = () => ok({ status: r.statusCode ?? 0, destino: r.headers.location, corpo: Buffer.concat(partes), tipo: r.headers["content-type"] ?? "" });
      r.on("data", (d: Buffer) => {
        total += d.length;
        partes.push(d);
        if (total >= maxBytes) { fim(); r.destroy(); }
      });
      r.on("end", fim);
      r.on("error", falha);
    });
    req.on("error", falha);
    req.end();
  });
}

export async function baixar(endereco: string, opcoes: { metodo?: "GET" | "HEAD"; maxBytes?: number; ms?: number } = {}): Promise<Resposta> {
  let u = urlPermitida(endereco);
  for (let salto = 0; salto < 5; salto++) {
    if (!u) throw new Error("endereço não permitido");
    const r = await umPedido(u, opcoes.metodo ?? "GET", opcoes.maxBytes ?? 200_000, opcoes.ms ?? 8000);
    if (r.status < 300 || r.status >= 400 || !r.destino) return { status: r.status, url: u.toString(), corpo: r.corpo, tipo: r.tipo };
    u = urlPermitida(new URL(r.destino, u).toString());
  }
  throw new Error("redirecionamentos demais");
}

export type EstadoLink = "ok" | "suspeito" | "quebrado";

/** Testa se um link abre. "suspeito" = o site respondeu algo que não prova que a página sumiu. */
export async function testarLink(url: string): Promise<EstadoLink> {
  try {
    // O YouTube responde 200 até para vídeo apagado; o oEmbed diz se ele existe.
    const yt = url.match(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/);
    const alvo = yt ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;
    const { status } = await baixar(alvo, { maxBytes: 2000 });
    if (status >= 200 && status < 300) return "ok";
    if (status === 404 || status === 410 || (yt && status === 400)) return "quebrado";
    return "suspeito";
  } catch (e) {
    const codigo = (e as NodeJS.ErrnoException).code;
    return codigo === "ENOTFOUND" || codigo === "EBLOQUEADO" || (e as Error).message === "endereço não permitido" ? "quebrado" : "suspeito";
  }
}

/** Executa em paralelo com limite, preservando a ordem. */
export async function emLotes<T, R>(itens: T[], limite: number, fn: (t: T, i: number) => Promise<R>): Promise<R[]> {
  const saida = new Array<R>(itens.length);
  let proximo = 0;
  await Promise.all(Array.from({ length: Math.min(limite, itens.length) }, async () => {
    while (proximo < itens.length) { const i = proximo++; saida[i] = await fn(itens[i], i); }
  }));
  return saida;
}
