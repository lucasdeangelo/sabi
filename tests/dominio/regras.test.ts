import { describe, expect, it } from "vitest";

import { fontesDaBusca, topicoCoberto } from "@/lib/domain/cobertura";
import { dataExiste, diasEntre, idade, inicioDaSemana, lerDataBr, somarDias } from "@/lib/domain/datas";
import { nivel, nomeArena, ofensivaAtual, topicoAtual, xpDoNivel } from "@/lib/domain/progresso";
import { pontuar, type Sinais } from "@/lib/domain/ranking";
import { avaliarCartao, avaliarTopico, intercalar, type EstadoRevisao } from "@/lib/domain/revisao";
import { forcaDaSenha } from "@/lib/domain/senha";
import { idYoutube, normalizarUrl } from "@/lib/domain/urls";

describe("revisão espaçada", () => {
  const inicio: EstadoRevisao = { degrau: 0, seguidas: 0, dominio: "visto" };
  it("sobe 1, 3, 7, 21 e consolida só depois da lembrança aos 21 dias", () => {
    let e: EstadoRevisao & { dias?: number } = inicio;
    const dias: number[] = [];
    const dominio: string[] = [];
    for (let i = 0; i < 4; i++) { e = avaliarTopico(e, "lembrei"); dias.push(e.dias!); dominio.push(e.dominio); }
    expect(dias).toEqual([3, 7, 21, 21]);
    expect(dominio).toEqual(["praticado", "praticado", "praticado", "consolidado"]);
  });
  it("esqueci volta ao começo e zera a sequência", () => {
    expect(avaliarTopico({ degrau: 3, seguidas: 5, dominio: "consolidado" }, "esqueci")).toEqual({ degrau: 0, seguidas: 0, dominio: "praticado", dias: 1 });
    expect(avaliarTopico(inicio, "esqueci").dominio).toBe("visto");
  });
  it("esforço repete o degrau", () => expect(avaliarTopico({ ...inicio, degrau: 1 }, "esforco").dias).toBe(3));
  it("cartões: 1, 2, 5, 12 na primeira vez e crescem depois", () => {
    expect((["esqueci", "esforco", "lembrei", "facil"] as const).map((n) => avaliarCartao(0, n))).toEqual([1, 2, 5, 12]);
    expect(avaliarCartao(5, "lembrei")).toBe(13);
    expect(avaliarCartao(170, "facil")).toBe(180);
  });
  it("mistura módulos sem perder itens", () => {
    expect(intercalar(["a1", "a2", "a3", "b1"], (x) => x[0])).toEqual(["a1", "b1", "a2", "a3"]);
  });
});

describe("progresso", () => {
  it("nível", () => {
    expect(nivel(0)).toEqual({ nivel: 1, pct: 0, falta: 100 });
    expect(nivel(99).nivel).toBe(1);
    expect(nivel(100).nivel).toBe(2);
    expect(nivel(xpDoNivel(10)).nivel).toBe(10);
  });
  it("arenas", () => expect([0, 3, 4, 8, 15].map(nomeArena)).toEqual(["Bronze IV", "Bronze I", "Prata IV", "Ouro IV", "Diamante I"]));
  it("ofensiva com folga semanal e descanso", () => {
    const p = { ofensiva: 5, ultimo_estudo: "2026-12-20", folga_em: null, descanso_ate: null };
    expect(ofensivaAtual(p, "2026-12-21")).toBe(5);
    expect(ofensivaAtual(p, "2026-12-22")).toBe(5);
    expect(ofensivaAtual({ ...p, folga_em: "2026-12-18" }, "2026-12-22")).toBe(0);
    expect(ofensivaAtual(p, "2026-12-23")).toBe(0);
    expect(ofensivaAtual({ ...p, descanso_ate: "2026-12-30" }, "2026-12-28")).toBe(5);
  });
  it("tópico atual", () => expect(topicoAtual([{ id: "a", feito: true }, { id: "b", feito: false }])).toBe("b"));
});

describe("ranking e cobertura", () => {
  const s: Sinais = { aprovado: false, status: "ok", papel: "explicacao", duracao_seg: null, idioma: "pt", metricas: {}, fonte: "wikipedia", fonte_peso: 1, autor_peso: 1, nivel: "iniciante", relevancia: 0.5, soma_notas: 0, n_notas: 0, n_nao_ajudou: 0, n_interacoes: 0 };
  it("confere com a conta feita à mão", () => expect(pontuar(s)).toBeCloseTo(0.35 * 0.5 + 0.2 * 0.5 + 0.15 * 0.5 + 0.2 * 0.625 + 0.1, 6));
  it("quebrado zera e suspeito vale metade", () => {
    expect(pontuar({ ...s, status: "quebrado" })).toBe(0);
    expect(pontuar({ ...s, status: "suspeito" })).toBeCloseTo(pontuar(s) / 2, 6);
  });
  it("cobertura pede 2 explicações e 1 prática", () => {
    const i = (papel: string, pontuacao = 0.5, status = "ok") => ({ papel, pontuacao, status, oculto: false });
    expect(topicoCoberto([i("explicacao"), i("explicacao"), i("pratica")])).toBe(true);
    expect(topicoCoberto([i("explicacao"), i("explicacao", 0.3), i("pratica")])).toBe(false);
    expect(topicoCoberto([i("explicacao"), i("explicacao")])).toBe(false);
  });
  it("faculdade busca também em artigos e livros", () => expect(fontesDaBusca("faculdade")).toContain("openalex"));
});

describe("datas, urls e senha", () => {
  it("datas", () => {
    expect(somarDias("2026-12-31", 1)).toBe("2027-01-01");
    expect(diasEntre("2026-12-20", "2026-12-23")).toBe(3);
    expect(inicioDaSemana("2026-12-20")).toBe("2026-12-14");
    expect(inicioDaSemana("2026-12-21")).toBe("2026-12-21");
    expect(lerDataBr("31/02/2010")).toBeNull();
    expect(lerDataBr("05/03/2010")).toBe("2010-03-05");
    expect(idade("2013-12-24", "2026-12-23")).toBe(12);
    expect(idade("2013-12-23", "2026-12-23")).toBe(13);
  });
  it("urls", () => {
    expect(normalizarUrl("https://youtu.be/abc12345678")).toBe("https://www.youtube.com/watch?v=abc12345678");
    expect(normalizarUrl("http://www.Site.com/a/?utm_source=x&b=1")).toBe("https://site.com/a?b=1");
    expect(idYoutube("https://site.com/watch?v=abc12345678")).toBeNull();
  });
  it("senha", () => expect(["abc", "abcdefgh", "abcdefg1", "Abcdefg1"].map((x) => forcaDaSenha(x).nivel)).toEqual([1, 1, 2, 3]));
});

it("data impossível é recusada", () => {
  expect(["2026-99-99", "2026-02-30", "2026-2-3", "nada", ""].map(dataExiste)).toEqual([null, null, null, null, null]);
  expect(dataExiste("2008-02-29")).toBe("2008-02-29");
});
