export type ItemCobertura = { papel: string; status: string; oculto: boolean; pontuacao: number | null };

/** Um tópico está coberto com 2+ explicações e 1+ prática no ar, visíveis e com nota de 0,4 para cima. */
export function topicoCoberto(itens: ItemCobertura[]): boolean {
  const bons = itens.filter((i) => i.status === "ok" && !i.oculto && (i.pontuacao ?? 0) >= 0.4);
  return bons.filter((i) => i.papel === "explicacao").length >= 2 && bons.some((i) => i.papel === "pratica");
}

export const fontesDaBusca = (publico: string | null) =>
  publico === "faculdade" ? ["youtube", "wikipedia", "openalex", "openlibrary"] : ["youtube", "wikipedia"];
