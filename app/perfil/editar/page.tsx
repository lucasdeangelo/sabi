import type { Metadata } from "next";

import { ICONES_GRATIS, MOLDURAS_GRATIS } from "@/components/avatar";
import { FormPerfil } from "@/components/pessoal-cliente";
import { Cabecalho, Tela } from "@/components/ui";
import { requireAluno } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Editar perfil" };
const NOMES: Record<string, string> = { "inicial-sol": "Inicial amarela", "inicial-agua": "Inicial azul", "inicial-lilas": "Inicial lilás", "inicial-coral": "Inicial coral", "moldura-ouro": "Moldura Ouro", "moldura-agua": "Moldura Água" };

export default async function EditarPerfil() {
  const { db, perfil } = await requireAluno();
  const [{ data: itens }, { data: tenho }] = await Promise.all([db.from("loja_item").select("slug, tipo, nome, preco, ativo").order("ordem"), db.from("inventario").select("item")]);
  const meus = new Set((tenho ?? []).map((i) => i.item));
  const montar = (gratis: string[], tipo: string) => [
    ...gratis.map((s) => ({ slug: s, nome: NOMES[s], preco: null })),
    ...(itens ?? []).filter((i) => i.tipo === tipo && (i.ativo || meus.has(i.slug))).map((i) => ({ slug: i.slug, nome: i.nome, preco: meus.has(i.slug) ? null : i.preco })),
  ];
  return <Tela><Cabecalho voltar="/perfil" fechar titulo="Editar perfil" sobre="Seu nome, ícone e moldura" /><FormPerfil nome={perfil.nome} icone={perfil.icone} moldura={perfil.moldura} icones={montar(ICONES_GRATIS, "icone")} molduras={montar(MOLDURAS_GRATIS, "moldura")} /></Tela>;
}
