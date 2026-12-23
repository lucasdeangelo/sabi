import "server-only";

import { requireAluno } from "@/lib/auth/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export type Alvo = { topico?: string; questao?: string; nota?: string };
export const lerAlvo = (x: Record<string, unknown>): Alvo => {
  const id = (v: unknown) => (typeof v === "string" && UUID.test(v) ? v : undefined);
  return { topico: id(x.topico), questao: id(x.questao), nota: id(x.nota) };
};

/** O que o tutor pode saber: só o que o próprio aluno vê (RLS), sem nome nem e-mail. */
export async function contextoDoTutor(a: Alvo): Promise<{ bloqueado?: true; assunto: string; topico: string | null; texto: string }> {
  const { db } = await requireAluno();
  const bloqueio = { bloqueado: true as const, assunto: "Prova em andamento", topico: null, texto: "" };
  // Campeonato aberto: sem tutor em lugar nenhum, porque daria para colar a questão na conversa livre.
  const { count: prova } = await db.from("simulado").select("id", { count: "exact", head: true }).not("campeonato_id", "is", null).is("finalizado_em", null).gt("prazo_em", new Date().toISOString());
  if (prova) return bloqueio;
  if (a.questao) {
    // Prova com gabarito só no fim (simulado ou campeonato): sem ajuda enquanto estiver aberta.
    const { count } = await db.from("simulado").select("id", { count: "exact", head: true }).is("finalizado_em", null).eq("gabarito_no_fim", true).contains("questoes", [a.questao]);
    if (count) return bloqueio;
    const { data: q } = await db.from("questao").select("enunciado, alternativas, topico(id, titulo)").eq("id", a.questao).maybeSingle();
    if (q) return { assunto: q.topico?.titulo ?? "Questão", topico: q.topico?.id ?? null, texto: `Tópico: ${q.topico?.titulo}\nO aluno está resolvendo esta questão agora. Dê só dicas e o próximo passo, sem dizer a letra certa.\n${q.enunciado}\n${(q.alternativas as { letra: string; texto: string }[]).map((x) => `${x.letra}) ${x.texto}`).join("\n")}` };
  }
  if (a.nota) {
    const { data: n } = await db.from("nota").select("titulo, texto").eq("id", a.nota).maybeSingle();
    if (n) return { assunto: n.titulo, topico: null, texto: `Nota escrita pelo aluno, "${n.titulo}":\n${n.texto.slice(0, 8000)}` };
  }
  if (a.topico) {
    const { data: t } = await db.from("topico").select("id, titulo, descricao, pergunta_guia(texto), modulo(titulo, trilha(titulo, nivel)), ciclo(resumo)").eq("id", a.topico).maybeSingle();
    if (t) return { assunto: t.titulo, topico: t.id, texto: `Trilha: ${t.modulo?.trilha?.titulo} (nível ${t.modulo?.trilha?.nivel ?? "não informado"})\nMódulo: ${t.modulo?.titulo}\nTópico: ${t.titulo}\n${t.descricao ?? ""}\nPerguntas-guia: ${t.pergunta_guia.map((p) => p.texto).join(" | ")}${t.ciclo[0]?.resumo ? `\nResumo que o aluno escreveu: ${t.ciclo[0].resumo.slice(0, 3000)}` : ""}` };
  }
  return { assunto: "Conversa livre", topico: null, texto: "Sem tópico escolhido. Pergunte o que o aluno está estudando, se ajudar." };
}
