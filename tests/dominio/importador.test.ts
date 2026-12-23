import { describe, expect, it } from "vitest";

import { contar, lerTrilha } from "@/lib/domain/importador";

describe("importador", () => {
  it("lê o formato do app", () => {
    const t = lerTrilha("# ENEM\n## Funções\n### Função afim\n- Pergunta-guia: O que é a?\n- [Vídeo] Aula | https://youtu.be/abc12345678\n- [Exercício] Lista | https://exemplo.com/lista\n### Quadrática\n- [Artigo] Texto | https://pt.wikipedia.org/wiki/X");
    expect(t.titulo).toBe("ENEM");
    expect(contar(t)).toEqual({ modulos: 1, topicos: 2, links: 3, questoes: 0 });
    expect(t.modulos[0].topicos[0].perguntas).toEqual(["O que é a?"]);
    expect(t.modulos[0].topicos[0].links.map((l) => l.tipo)).toEqual(["video", "exercicio"]);
    expect(t.modulos[0].topicos[0].links[0].titulo).toBe("Aula");
  });
  it("tolera a resposta crua de um chatbot, como na tela", () => {
    const t = lerTrilha(`## Trilha: Cálculo I (Engenharia)
### Módulo 1 · Funções
- Revisão de funções do 1º e 2º grau
  khanacademy.org/math/algebra
- Lista de exercícios 1 (PDF)
### Módulo 2 · Limites
- Vídeo: limites de forma intuitiva
  youtube.com/watch?v=...
- Questão: calcule lim x→2 (x²−4)/(x−2)
### Módulo 3 · Derivadas
- Regras de derivação (resumo)
...`);
    expect(t.titulo).toBe("Cálculo I (Engenharia)");
    expect(t.modulos.map((m) => m.titulo)).toEqual(["Funções", "Limites", "Derivadas"]);
    const [f, l] = t.modulos.map((m) => m.topicos[0]);
    expect(f.links).toEqual([{ titulo: "Revisão de funções do 1º e 2º grau", url: "https://khanacademy.org/math/algebra", tipo: "artigo" }]);
    expect(f.semLink).toEqual(["Lista de exercícios 1 (PDF)"]);
    expect(l.questoes).toEqual(["calcule lim x→2 (x²−4)/(x−2)"]);
    expect(l.links).toEqual([]);
  });
  it("aceita links em Markdown e módulos sem nome de trilha", () => {
    const t = lerTrilha("## A\n1. [Curso de lógica](https://exemplo.com/curso)\n## B\n- **Livro**: https://exemplo.com/livro");
    expect(t.titulo).toBe("");
    expect(t.modulos[0].topicos[0].links[0]).toEqual({ titulo: "Curso de lógica", url: "https://exemplo.com/curso", tipo: "curso" });
    expect(t.modulos[1].topicos[0].links[0].titulo).toBe("Livro");
  });
  it("aceita o JSON do app e recusa endereço que não é http", () => {
    const t = lerTrilha(JSON.stringify({ titulo: "X", modulos: [{ titulo: "M", topicos: [{ titulo: "T", links: [{ titulo: "a", url: "javascript:alert(1)" }, { titulo: "b", url: "https://b.com/x" }] }] }] }));
    expect(t.modulos[0].topicos[0].links.map((l) => l.titulo)).toEqual(["b"]);
  });
  it("texto sem estrutura não vira trilha", () => expect(contar(lerTrilha("oi, tudo bem?")).modulos).toBe(0));
});
