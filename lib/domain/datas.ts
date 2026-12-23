export const FUSO = "America/Sao_Paulo";

/** Data de hoje no fuso do aluno, como "2026-12-23" (igual a public.hoje() no banco). */
export function hoje(agora = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(agora);
}

export function somarDias(dia: string, n: number): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86_400_000);
}

/** Segunda-feira da semana de `dia`. */
export function inicioDaSemana(dia: string): string {
  const semana = (new Date(`${dia}T12:00:00Z`).getUTCDay() + 6) % 7;
  return somarDias(dia, -semana);
}

const fmt = (opcoes: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opcoes });
const doDia = (dia: string) => new Date(`${dia}T12:00:00Z`);

export const diaCurto = (dia: string) => fmt({ day: "2-digit", month: "2-digit" }).format(doDia(dia));
export const diaExtenso = (dia: string) => fmt({ day: "numeric", month: "long" }).format(doDia(dia));
export const diaComSemana = (dia: string) => {
  const t = fmt({ weekday: "long", day: "numeric", month: "long" }).format(doDia(dia));
  return t[0].toUpperCase() + t.slice(1);
};
export const mesAno = (dia: string) => {
  const t = fmt({ month: "long", year: "numeric" }).format(doDia(dia)).replace(" de ", " ");
  return t[0].toUpperCase() + t.slice(1);
};
export const semanaCurta = (dia: string) => {
  const t = fmt({ weekday: "short" }).format(doDia(dia)).replace(".", "");
  return t[0].toUpperCase() + t.slice(1);
};
export const horaLocal = (instante: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).format(new Date(instante));

export function saudacao(agora = new Date()): string {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: FUSO, hour: "numeric", hourCycle: "h23" }).format(agora));
  return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export function duracao(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

/** Idade em anos completos. `nascimento` e `em` como "AAAA-MM-DD". */
export function idade(nascimento: string, em: string): number {
  const [a, m, d] = nascimento.split("-").map(Number);
  const [ea, em_, ed] = em.split("-").map(Number);
  return ea - a - (em_ < m || (em_ === m && ed < d) ? 1 : 0);
}

/** "dd/mm/aaaa" → "aaaa-mm-dd", ou null se a data não existe. */
export function lerDataBr(texto: string): string | null {
  const m = texto.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  return dataExiste(`${m[3]}-${m[2]}-${m[1]}`);
}

/** Devolve a data "aaaa-mm-dd" só se ela existe no calendário. */
export function dataExiste(iso: string): string | null {
  const d = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null;
}

export const IDADE_MINIMA = 13;
