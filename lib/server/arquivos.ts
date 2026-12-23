import "server-only";

import { inflateRawSync } from "node:zlib";

import { extrairDePdf, iaLigada, ErroIA } from "@/lib/server/ia";

export const MAX_ARQUIVO = 8 * 1024 * 1024;
const MAX_XML = 20 * 1024 * 1024;

/** Lê um arquivo de dentro de um ZIP pelo diretório central (basta para DOCX). */
export function lerDoZip(zip: Buffer, nome: string): Buffer | null {
  let fim = zip.length - 22;
  const limite = Math.max(0, zip.length - 65_557);
  while (fim >= limite && zip.readUInt32LE(fim) !== 0x06054b50) fim--;
  if (fim < limite) return null;
  let p = zip.readUInt32LE(fim + 16);
  for (let i = zip.readUInt16LE(fim + 10); i > 0 && p + 46 <= zip.length && zip.readUInt32LE(p) === 0x02014b50; i--) {
    const metodo = zip.readUInt16LE(p + 10);
    const tamanho = zip.readUInt32LE(p + 20);
    const nomeLen = zip.readUInt16LE(p + 28);
    const local = zip.readUInt32LE(p + 42);
    if (zip.toString("utf8", p + 46, p + 46 + nomeLen) === nome) {
      const inicio = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const dados = zip.subarray(inicio, inicio + tamanho);
      return metodo === 0 ? dados : metodo === 8 ? inflateRawSync(dados, { maxOutputLength: MAX_XML }) : null;
    }
    p += 46 + nomeLen + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
  }
  return null;
}

const desfazerXml = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** Texto de um DOCX, com títulos e listas em Markdown e o endereço dos links ao lado do texto. */
export function textoDocx(zip: Buffer): string | null {
  const doc = lerDoZip(zip, "word/document.xml")?.toString("utf8");
  if (!doc) return null;
  const rels = new Map<string, string>();
  const relXml = lerDoZip(zip, "word/_rels/document.xml.rels")?.toString("utf8") ?? "";
  for (const m of relXml.matchAll(/<Relationship\b[^<>]*>/g)) {
    const id = m[0].match(/\bId="([^"]+)"/)?.[1];
    const alvo = m[0].match(/\bTarget="(https?:[^"]+)"/)?.[1];
    if (id && alvo) rels.set(id, desfazerXml(alvo));
  }
  // Corta por </w:p> e não deixa os padrões passarem de um "<": arquivo malformado não pode travar o servidor.
  return doc.split("</w:p>").slice(0, -1).flatMap((parte) => {
    const inicio = parte.search(/<w:p[ >]/);
    if (inicio < 0) return [];
    const p = parte.slice(inicio);
    const link = p.match(/<w:hyperlink\b[^<>]*r:id="([^"<>]+)"/)?.[1];
    const url = link && rels.get(link);
    let t = desfazerXml([...p.matchAll(/<w:t(?: [^<>]*)?>([^<]*)<\/w:t>|<w:br\/>|<w:tab\/>/g)].map((m) => m[1] ?? " ").join(""));
    if (url && !t.includes(url)) t += ` | ${url}`;
    const titulo = p.match(/<w:pStyle w:val="(?:Heading|Ttulo|Título)(\d)"/)?.[1];
    return titulo ? `${"#".repeat(Number(titulo))} ${t}` : /<w:numPr>/.test(p) ? `- ${t}` : t;
  }).join("\n");
}

export async function textoDoArquivo(arquivo: File, uso: "trilha" | "ementa"): Promise<string> {
  if (arquivo.size > MAX_ARQUIVO) throw new ErroIA("O arquivo passa de 8 MB. Envie um menor ou cole o texto.");
  const dados = Buffer.from(await arquivo.arrayBuffer());
  const ext = arquivo.name.toLowerCase().split(".").pop() ?? "";
  if (["txt", "md", "markdown", "json"].includes(ext)) return dados.toString("utf8");
  if (ext === "docx") {
    let t: string | null = null;
    try { t = textoDocx(dados); } catch { /* arquivo corrompido: cai na mensagem abaixo */ }
    if (!t?.trim()) throw new ErroIA("Não deu para ler esse DOCX. Tente colar o texto.");
    return t;
  }
  if (ext === "pdf" && dados.subarray(0, 5).toString() === "%PDF-") {
    if (!iaLigada()) throw new ErroIA("A leitura de PDF precisa da IA, que não está ligada. Cole o texto da trilha.");
    return extrairDePdf(dados.toString("base64"), uso);
  }
  throw new ErroIA("Envie um arquivo PDF, DOCX, Markdown, TXT ou JSON.");
}
