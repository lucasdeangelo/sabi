import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { lerTrilha } from "@/lib/domain/importador";
import { textoDocx } from "@/lib/server/arquivos";

/** ZIP mínimo com os arquivos dados, para montar um DOCX. */
function zip(arquivos: Record<string, string>): Buffer {
  const partes: Buffer[] = [], indice: Buffer[] = [];
  let pos = 0;
  for (const [nome, texto] of Object.entries(arquivos)) {
    const n = Buffer.from(nome), d = deflateRawSync(Buffer.from(texto));
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(d.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(pos, 42);
    partes.push(l, n, d); indice.push(c, n); pos += 30 + n.length + d.length;
  }
  const fim = Buffer.alloc(22); fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(indice.length / 2, 10); fim.writeUInt32LE(pos, 16);
  return Buffer.concat([...partes, ...indice, fim]);
}
const docx = (corpo: string, rels = "") => zip({ "word/document.xml": corpo, "word/_rels/document.xml.rels": rels });

describe("DOCX", () => {
  it("lê títulos, listas, quebras e links", () => {
    const t = textoDocx(docx(
      '<w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Biologia &amp; vida</w:t></w:r></w:p>' +
      '<w:p w:rsidR="1"><w:pPr><w:numPr></w:numPr></w:pPr><w:hyperlink w:history="1" r:id="r1"><w:r><w:t xml:space="preserve">Célula </w:t></w:r></w:hyperlink></w:p>' +
      "<w:p><w:r><w:t>a</w:t><w:br/><w:t>b</w:t></w:r></w:p></w:body>",
      '<Relationships><Relationship Id="r1" Type="x" Target="https://exemplo.com/a?b=1&amp;c=2"/></Relationships>'));
    expect(t).toBe("# Biologia & vida\n- Célula  | https://exemplo.com/a?b=1&c=2\na b");
  });
});

// Com os padrões antigos o tempo crescia ao quadrado: estes textos levavam minutos ou horas.
describe("texto feito para travar o servidor", () => {
  const n = 200_000;
  const casos: Record<string, () => unknown> = {
    "docx com <w:p sem fim": () => textoDocx(docx("<w:p ".repeat(n))),
    "docx com <w:t sem fim": () => textoDocx(docx(`<w:p >${"<w:t ".repeat(n)}</w:p>`)),
    "docx com link sem fim": () => textoDocx(docx(`<w:p >${"<w:hyperlink ".repeat(n)}</w:p>`)),
    "docx com relações sem fim": () => textoDocx(docx("<w:p ></w:p>", "<Relationship ".repeat(n))),
    ...Object.fromEntries(["a", "a.", "[", ":", "- ", "x:"].map((s) => [`linha de ${s}`, () => lerTrilha(`# A\n## B\n- ${s.repeat(n / s.length)}x`)])),
    "muitas linhas longas": () => lerTrilha(`# A\n## B\n${`- ${"a.".repeat(1200)}\n`.repeat(80)}`),
    "título longo": () => lerTrilha(`# A\n## x${":".repeat(n)}x\n### t`),
    "endereço longo em JSON": () => lerTrilha(JSON.stringify({ modulos: [{ topicos: [{ titulo: "t", links: [{ url: `https://a.com/${";".repeat(n)}x` }] }] }] })),
  };
  it.each(Object.entries(casos))("%s", (_, f) => {
    const t = performance.now();
    f();
    expect(performance.now() - t).toBeLessThan(1500);
  });
});
