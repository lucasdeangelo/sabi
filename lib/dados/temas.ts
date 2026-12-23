import "server-only";

import { cache } from "react";

import { createAdminClient } from "@/lib/supabase/admin";

export const CATEGORIAS = [
  { slug: "vestibular", nome: "Vestibular e ENEM", icone: "lapis", fundo: "bg-sol-claro border-sol-borda", forma: "bg-[#f0a81c]", tom: "sol" },
  { slug: "concurso", nome: "Concursos", icone: "predio", fundo: "bg-roxo-claro border-roxo-borda", forma: "bg-roxo-vivo", tom: "roxo" },
  { slug: "faculdade", nome: "Graduação", icone: "formatura", fundo: "bg-agua-clara border-agua-borda", forma: "bg-agua-viva", tom: "agua" },
  { slug: "livre", nome: "Aprender algo novo", icone: "sol", fundo: "bg-coral-claro border-coral-borda", forma: "bg-coral", tom: "coral" },
] as const;
export const categoria = (publico: string | null) => CATEGORIAS.find((c) => c.slug === publico) ?? CATEGORIAS[3];

/** Trilhas públicas, das mais estudadas para as menos. Só números somados saem daqui. */
export const temas = cache(async () => {
  const { data, error } = await createAdminClient().from("trilha")
    .select("id, titulo, objetivo, publico, area, trilha_aluno(count), modulo(topico(conteudo_topico(count), questao(count)))")
    .eq("publica", true).eq("situacao", "pronta").limit(200);
  if (error) throw new Error(`Falha ao ler os temas: ${error.message}`);
  return (data ?? []).map((t) => {
    const topicos = t.modulo.flatMap((m) => m.topico);
    return {
      id: t.id, titulo: t.titulo, objetivo: t.objetivo, publico: t.publico, area: t.area, alunos: t.trilha_aluno[0]?.count ?? 0, topicos: topicos.length,
      conteudos: topicos.reduce((n, x) => n + (x.conteudo_topico[0]?.count ?? 0), 0), questoes: topicos.reduce((n, x) => n + (x.questao[0]?.count ?? 0), 0),
    };
  }).sort((a, b) => b.alunos - a.alunos || a.titulo.localeCompare(b.titulo));
});
