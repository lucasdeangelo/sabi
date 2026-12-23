/** Escada da revisão espaçada, em dias. O índice é o "degrau". */
export const ESCADA = [1, 3, 7, 21] as const;

export type NotaRevisao = "esqueci" | "esforco" | "lembrei" | "facil";
export type Dominio = "visto" | "praticado" | "consolidado";
export type EstadoRevisao = { degrau: number; seguidas: number; dominio: Dominio };

/**
 * Próximo passo de um tópico. Esqueci volta ao início da escada; Esforço repete o degrau;
 * Lembrei e Fácil sobem um. Domínio: praticado com 1 lembrança boa; consolidado com 3 seguidas,
 * a última no degrau de 21 dias.
 */
export function avaliarTopico(e: EstadoRevisao, nota: NotaRevisao): EstadoRevisao & { dias: number } {
  if (nota === "esqueci") {
    return { degrau: 0, seguidas: 0, dominio: e.dominio === "visto" ? "visto" : "praticado", dias: ESCADA[0] };
  }
  if (nota === "esforco") return { ...e, seguidas: 0, dias: ESCADA[e.degrau] };
  const seguidas = e.seguidas + 1;
  const consolidou = seguidas >= 3 && e.degrau === ESCADA.length - 1;
  const degrau = Math.min(e.degrau + 1, ESCADA.length - 1);
  return { degrau, seguidas, dominio: consolidou || e.dominio === "consolidado" ? "consolidado" : "praticado", dias: ESCADA[degrau] };
}

/** Intervalo seguinte de um cartão, em dias. Na primeira vez: 1, 2, 5 e 12. */
export function avaliarCartao(intervalo: number, nota: NotaRevisao): number {
  const teto = 180;
  if (nota === "esqueci") return 1;
  if (nota === "esforco") return Math.min(teto, Math.max(2, Math.round(intervalo * 1.2)));
  if (nota === "lembrei") return Math.min(teto, Math.max(5, Math.round(intervalo * 2.5)));
  return Math.min(teto, Math.max(12, Math.round(intervalo * 4)));
}

export const prazoEm = (dias: number) => (dias === 1 ? "amanhã" : `em ${dias} dias`);

/** Alterna módulos para não revisar assuntos iguais em sequência. */
export function intercalar<T>(itens: T[], grupo: (t: T) => string): T[] {
  const filas = new Map<string, T[]>();
  for (const i of itens) filas.set(grupo(i), [...(filas.get(grupo(i)) ?? []), i]);
  const saida: T[] = [];
  while (saida.length < itens.length) for (const f of filas.values()) if (f.length) saida.push(f.shift()!);
  return saida;
}
