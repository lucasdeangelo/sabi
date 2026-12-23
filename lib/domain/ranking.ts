/**
 * Pontuação de um conteúdo dentro de um tópico:
 * 0,35 relevância + 0,20 confiança + 0,15 popularidade + 0,20 avaliação dos alunos + 0,10 adequação.
 * Mesma fórmula da antiga recalcular_ranking (migração 20261218214221).
 */
export type Sinais = {
  aprovado: boolean;
  status: "ok" | "suspeito" | "quebrado";
  papel: string;
  duracao_seg: number | null;
  idioma: string | null;
  metricas: Record<string, unknown> | null;
  fonte: string;
  fonte_peso: number;
  autor_peso: number;
  nivel: string | null;
  relevancia: number;
  soma_notas: number;
  n_notas: number;
  n_nao_ajudou: number;
  n_interacoes: number;
};

export function pontuar(s: Sinais): number {
  if (s.status === "quebrado") return 0;
  const metrica = (k: string) => Number(s.metricas?.[k] ?? 0) || 0;
  const confianca = s.aprovado ? 1 : Math.min(1, (s.fonte_peso * s.autor_peso) / 2);
  const popularidade =
    s.fonte === "youtube" ? Math.min(1, Math.log10(metrica("views") + 1) / 7)
    : s.fonte === "openalex" ? Math.min(1, Math.log10(metrica("citacoes") + 1) / 4)
    : 0.5;
  // Média bayesiana: parte de 5 notas 3,5 para um voto só não decidir nada.
  const media = (5 * 3.5 + s.soma_notas) / (5 + s.n_notas);
  const alunos = Math.max(0, (media - 1) / 4 - (s.n_interacoes ? s.n_nao_ajudou / s.n_interacoes : 0));
  const longa = s.papel === "explicacao" && s.duracao_seg !== null && (s.duracao_seg < 300 || s.duracao_seg > 1500);
  const adequacao = (longa ? 0.5 : 1) * (s.idioma === "en" && s.nivel === "iniciante" ? 0.6 : 1);
  const nota = 0.35 * s.relevancia + 0.2 * confianca + 0.15 * popularidade + 0.2 * alunos + 0.1 * adequacao;
  return s.status === "suspeito" ? nota * 0.5 : nota;
}
