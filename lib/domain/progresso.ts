import { diasEntre } from "@/lib/domain/datas";

/** XP total para chegar ao nível n: 0, 100, 300, 600, 1000… */
export const xpDoNivel = (n: number) => 50 * n * (n - 1);

export function nivel(xp: number): { nivel: number; pct: number; falta: number } {
  let n = 1;
  while (xpDoNivel(n + 1) <= xp) n++;
  const base = xpDoNivel(n);
  const alvo = xpDoNivel(n + 1);
  return { nivel: n, pct: Math.floor(((xp - base) / (alvo - base)) * 100), falta: alvo - xp };
}

const METAIS = ["Bronze", "Prata", "Ouro", "Diamante"];
const ROMANOS = ["IV", "III", "II", "I"];
/** Arena 0 = Bronze IV … 15 = Diamante I. */
export const nomeArena = (a: number) => `${METAIS[Math.floor(a / 4)]} ${ROMANOS[a % 4]}`;
export const metalArena = (a: number) => METAIS[Math.floor(a / 4)];

/** Ofensiva que ainda vale hoje. Um dia de folga por semana e o modo descanso não quebram a sequência. */
export function ofensivaAtual(
  p: { ofensiva: number; ultimo_estudo: string | null; folga_em: string | null; descanso_ate: string | null },
  dia: string,
): number {
  if (!p.ultimo_estudo) return 0;
  const parado = diasEntre(p.ultimo_estudo, dia);
  if (parado <= 1) return p.ofensiva;
  if (p.descanso_ate && diasEntre(p.descanso_ate, dia) <= 1) return p.ofensiva;
  const temFolga = !p.folga_em || diasEntre(p.folga_em, dia) > 7;
  return parado === 2 && temFolga ? p.ofensiva : 0;
}

export const METAS = [
  { xp: 10, nome: "Leve", tempo: "10 min por dia", minutos: 10 },
  { xp: 20, nome: "Regular", tempo: "20 min por dia", minutos: 20 },
  { xp: 40, nome: "Puxado", tempo: "45 min por dia", minutos: 45 },
  { xp: 80, nome: "Intenso", tempo: "1h30 ou mais por dia", minutos: 90 },
] as const;
export const minutosDaMeta = (xp: number) => METAS.find((m) => m.xp === xp)?.minutos ?? 20;

export const XP = { leitura: 5, video: 10, topico: 20, revisao: 5, cartao: 1, questao: 5 } as const;
/** Baú do módulo: recompensa fixa e visível antes de abrir. Nada de sorteio (ECA Digital, art. 20). */
export const BAU = { moedas: 30 } as const;

export type EstadoTopico = { id: string; feito: boolean };
/** O primeiro tópico não concluído é o atual; os seguintes ficam bloqueados. */
export function topicoAtual(topicos: EstadoTopico[]): string | null {
  return topicos.find((t) => !t.feito)?.id ?? null;
}

export type Medalha = { slug: string; nome: string; regra: string; tipo: "medalha" | "insignia" | "trofeu"; cor: string; tem: boolean };
export function medalhas(s: {
  topicos: number; consolidados: number; maiorOfensiva: number; acertos: number; revisoes: number; simulados: number;
  arena: number; campeonatos: number;
}): Medalha[] {
  const m = (slug: string, nome: string, regra: string, tipo: Medalha["tipo"], cor: string, tem: boolean) => ({ slug, nome, regra, tipo, cor, tem });
  return [
    m("primeiro-topico", "Primeiro passo", "Conclua 1 tópico", "medalha", "#2CC3C8", s.topicos >= 1),
    m("dez-topicos", "Dez tópicos", "Conclua 10 tópicos", "medalha", "#FFC23D", s.topicos >= 10),
    m("ofensiva-7", "Uma semana", "Estude 7 dias seguidos", "medalha", "#FF6B4A", s.maiorOfensiva >= 7),
    m("ofensiva-30", "Um mês", "Estude 30 dias seguidos", "medalha", "#7C6CF2", s.maiorOfensiva >= 30),
    m("cem-acertos", "Cem acertos", "Acerte 100 questões", "medalha", "#E09B5A", s.acertos >= 100),
    m("memoria", "Boa memória", "Faça 20 revisões", "insignia", "#0B7F84", s.revisoes >= 20),
    m("consolidado", "Para sempre", "Consolide 1 tópico", "insignia", "#0E7A43", s.consolidados >= 1),
    m("simulados", "Prova de fogo", "Termine 5 simulados", "insignia", "#8A5A00", s.simulados >= 5),
    m("prata", "Arena Prata", "Chegue à arena Prata", "trofeu", "#A9B8BA", s.arena >= 4),
    m("ouro", "Arena Ouro", "Chegue à arena Ouro", "trofeu", "#FFC23D", s.arena >= 8),
    m("campeonato", "No pódio", "Fique entre os premiados de um campeonato", "trofeu", "#5B4BD6", s.campeonatos >= 1),
  ];
}
