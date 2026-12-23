export const CORES_NOTA = {
  sol: { nome: "Amarelo", fundo: "bg-sol-claro border-sol-borda", tag: "text-sol-texto" },
  agua: { nome: "Água", fundo: "bg-agua-clara border-agua-borda", tag: "text-agua" },
  lilas: { nome: "Lilás", fundo: "bg-roxo-claro border-roxo-borda", tag: "text-roxo" },
  coral: { nome: "Coral", fundo: "bg-coral-claro border-coral-borda", tag: "text-coral-texto" },
  menta: { nome: "Menta", fundo: "bg-verde-claro border-verde-borda", tag: "text-verde" },
} as const;
export type CorNota = keyof typeof CORES_NOTA;
export const corNota = (c: string) => CORES_NOTA[(c in CORES_NOTA ? c : "sol") as CorNota];

/** Texto da nota sem as marcas, para o cartão da lista. */
export const semMarcas = (t: string) => t.replace(/\*\*|==|^#+ /gm, "").replace(/^[-*] \[[ x]\] /gim, "• ").replace(/^[-*] /gm, "• ").replace(/\*([^*\n]+)\*/g, "$1");
